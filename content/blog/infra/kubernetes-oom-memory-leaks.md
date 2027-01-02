+++
title = "Debugging OOMKilled Pods in Two Python Services"
date = 2026-02-16T00:00:00+00:00
draft = false
math = false
author = "Krishnatejaswi S"
description = "Four bugs found while debugging OOMKilled Kubernetes pods: async calls that never ran, a MongoClient per call, a cache that never deleted entries, and unclosed PyMuPDF documents."
tags = ["infra", "kubernetes", "python", "debugging", "memory"]
+++

> **Correction, 2 January 2027.** The first version of this post said that calling an async function without `await` leaks memory. It doesn't. Python frees the coroutine right away, and the real bug is that the work never runs. I've also corrected the warning filter, the search command, the `kubectl` advice and the claim that PyMuPDF memory is only freed by `close()`, and removed a growth rate that didn't match the graph.

A pod restarts at 3 AM. Then again at 3:14. By 3:30 it's in a `CrashLoopBackOff`. The dashboard shows memory climbing in a clean line - no spikes, no sudden jumps - just a slow, relentless climb until the OOM killer steps in.

This is the story of how I tracked down four bugs across two Python services running on Kubernetes. Not all of them were leaks, but none of them raised an obvious error.

No names. No product details. Just the bugs, the fixes, and the lessons.

## The setup

We had a multi-service platform running on Kubernetes. Two services are relevant here:

- **Service A**: A document management service. It handled CRUD operations, search indexing, audit logging, and authorization precomputation. Built with FastAPI and async Python, backed by MongoDB and a vector store.

- **Service B**: A PDF processing service. It parsed documents, extracted text via OCR, and broke content into structured clauses. Heavy on PyMuPDF (fitz) for PDF rendering and Tesseract for OCR.

Both services ran as single-container pods with resource limits. Service A had a 2Gi memory limit. Service B had 4Gi.

Both were getting OOMKilled. Regularly.

## The symptoms

Service A's memory graph looked like this:

```
Memory (MB)
2048 |                                              ╱ OOMKilled
     |                                           ╱
1536 |                                        ╱
     |                                     ╱
1024 |                                  ╱
     |                               ╱
 512 |                            ╱
     |                         ╱
   0 |________________________╱
     0h        6h        12h        18h        24h
```

A steady climb. No spikes. No correlation with traffic. Just a ramp.

Service B was different - it'd spike during document processing batches and never come back down:

```
Memory (MB)
4096 |          ╱╲        ╱╲
     |        ╱   ╲     ╱   ╲    ╱ OOMKilled
3072 |      ╱      ╲  ╱      ╲ ╱
     |    ╱         ╲╱        ╱
2048 |  ╱                   ╱
     |╱                   ╱
1024 |                  ╱
     |               ╱
   0 |______________╱
     0h     2h     4h     6h     8h     10h
```

Every batch pushed memory up. It came down a little, but never to baseline. Something from each batch was being kept.

## Bug #1: The coroutines that never ran

This one isn't a memory leak, but it turned up while I was looking for one. It looked like perfectly normal Python code:

```python
class BaseDoc:
    def _write_audit_log(self, action, old_data, new_data):
        enqueue_audit_create(self, action, old_data, new_data)

    async def save(self, *args, **kwargs):
        old = await self.get(self.id)
        result = await super().save(*args, **kwargs)
        self._write_audit_log("update", old, result)
        await create_snapshots(self.id)
        await insert_versions_docs(self.id)
        return result
```

Spot the bug?

`_write_audit_log` calls `enqueue_audit_create()`, which is an **async function**. But `_write_audit_log` is not async, and it doesn't `await` the call. It just calls it.

When you call an async function without `await`, Python creates a coroutine object but never runs it. Nothing else refers to that object, so Python frees it straight away, along with its hold on `old_data` and `new_data`. Memory doesn't grow. The audit log entry just never gets written.

Python does warn about this by default (`RuntimeWarning: coroutine 'enqueue_audit_create' was never awaited`). In a noisy production service running dozens of requests per second, that line is easy to miss.

The same pattern appeared elsewhere:

```python
# In the CRUD endpoints
async def create_document(request):
    doc = await Document.create(request.data)
    enqueue_audit_create(doc)       # ← async, not awaited
    qdrant_upserts(doc)             # ← async, not awaited
    return doc

async def update_document(request):
    doc = await Document.update(request.data)
    enqueue_audit_update(doc)       # ← async, not awaited
    qdrant_upserts(doc)             # ← async, not awaited
    return doc
```

Here the audit entry and the vector store update were both skipped. The request still succeeded, so nothing looked wrong from the outside.

### The fix

Straightforward once you see it:

```python
class BaseDoc:
    async def _write_audit_log(self, action, old_data, new_data):
        await enqueue_audit_create(self, action, old_data, new_data)

    async def save(self, *args, **kwargs):
        old = await self.get(self.id)
        result = await super().save(*args, **kwargs)
        await self._write_audit_log("update", old, result)
        await create_snapshots(self.id)
        await insert_versions_docs(self.id)
        return result
```

And in the CRUD endpoints:

```python
async def create_document(request):
    doc = await Document.create(request.data)
    await enqueue_audit_create(doc)
    await qdrant_upserts(doc)
    return doc
```

### The lesson

**An async call without `await` does nothing.** It doesn't crash or raise. The work is skipped and you get one warning in the logs.

Let a type checker catch it before it ships. mypy reports it with its default settings, as long as the calling function has type annotations:

```text
error: Value of type "Coroutine[Any, Any, None]" must be used  [unused-coroutine]
note: Are you missing an await?
```

Setting `warnings.filterwarnings("error", ...)` for this warning doesn't help much. Python raises it while cleaning up the coroutine, so it prints the error and your code carries on.

## Bug #2: Creating a new MongoClient on every authorization check

The authorization layer needed to precompute user access contexts. To do this, it queried MongoDB directly (not through the async ODM) using PyMongo's synchronous `MongoClient`.

The code looked like this:

```python
class AuthorizationPrecompute:
    def get_user_permissions(self, user_id):
        client = MongoClient(MONGO_URI)
        db = client["main_db"]
        permissions = list(db.permissions.find({"user": user_id}))
        client.close()
        return permissions

    def get_role_policies(self, role_id):
        client = MongoClient(MONGO_URI)
        db = client["main_db"]
        policies = list(db.policies.find({"role": role_id}))
        client.close()
        return policies

    def get_org_settings(self, org_id):
        client = MongoClient(MONGO_URI)
        db = client["main_db"]
        settings = db.settings.find_one({"org": org_id})
        client.close()
        return settings

    # ... 10 more methods, each creating its own MongoClient
```

Thirteen methods. Thirteen `MongoClient()` instantiations per authorization check.

Each `MongoClient` creates a connection pool, background SDAM monitoring threads, and internal caches. Even with `client.close()`, the cleanup isn't instant - Python's garbage collector has to reclaim the thread stacks, socket buffers, and internal data structures.

And if an exception happens between `MongoClient()` and `client.close()`, the client never gets closed at all. The connection pool lives on, holding threads and sockets until the GC eventually (maybe) collects them.

At 50 requests/second, each triggering an auth check, we were creating **650 MongoClient instances per second**. Most were closed, but the transient memory pressure and leaked exceptions meant we were always carrying a few hundred orphaned connection pools.

### The fix

One shared client with a connection pool:

```python
class AuthorizationPrecompute:
    _client = None

    @classmethod
    def _get_client(cls):
        if cls._client is None:
            cls._client = MongoClient(
                MONGO_URI,
                maxPoolSize=20,
                serverSelectionTimeoutMS=5000
            )
        return cls._client

    def get_user_permissions(self, user_id):
        db = self._get_client()["main_db"]
        return list(db.permissions.find({"user": user_id}))

    def get_role_policies(self, role_id):
        db = self._get_client()["main_db"]
        return list(db.policies.find({"role": role_id}))
```

Connection overhead went from ~50ms per call (TCP handshake + auth each time) to ~5ms (reused connection from pool).

### The lesson

**Each `MongoClient` is an entire connection pool, not a single connection.** Creating one per function call is like starting a new database server for every query. Always share a single client instance (or at most one per thread/worker). And if you can't guarantee `close()` will be called (i.e., exceptions exist), you definitely need a shared instance.

## Bug #3: Cache entries that never expire

The authorization layer also had an in-memory cache for user access contexts:

```python
class UserAccessContextCache:
    def __init__(self, ttl_seconds=300):
        self._cache = {}
        self._ttl = ttl_seconds

    def get(self, key):
        entry = self._cache.get(key)
        if entry and time.time() - entry["created"] < self._ttl:
            return entry["value"]
        return None

    def set(self, key, value):
        self._cache[key] = {
            "value": value,
            "created": time.time()
        }
```

See the problem?

When `get()` finds an expired entry, it just returns `None`. It doesn't delete the entry. The stale data sits in the dict forever.

And `set()` only adds entries. Nothing ever removes them.

Over time, this cache grows without bound. Every unique user who hits the service gets a cache entry that is never cleaned up. The access context objects themselves can be large - they contain permission trees, role hierarchies, and org settings.

With 200MB of stale cache entries after a day of operation, this was a significant contributor to the memory ramp.

### The fix

Add proactive cleanup:

```python
class UserAccessContextCache:
    def __init__(self, ttl_seconds=300, cleanup_interval=60):
        self._cache = {}
        self._ttl = ttl_seconds
        self._cleanup_interval = cleanup_interval
        self._last_cleanup = time.time()

    def _cleanup_expired(self):
        now = time.time()
        if now - self._last_cleanup < self._cleanup_interval:
            return
        self._last_cleanup = now
        expired_keys = [
            k for k, v in self._cache.items()
            if now - v["created"] >= self._ttl
        ]
        for k in expired_keys:
            del self._cache[k]

    def get(self, key):
        self._cleanup_expired()
        entry = self._cache.get(key)
        if entry and time.time() - entry["created"] < self._ttl:
            return entry["value"]
        # Delete on read if expired
        if key in self._cache:
            del self._cache[key]
        return None

    def set(self, key, value):
        self._cleanup_expired()
        self._cache[key] = {
            "value": value,
            "created": time.time()
        }
```

Cleanup runs at most once per minute and removes all entries older than TTL.

### The lesson

**Every in-memory cache needs an eviction strategy.** If there's no mechanism to remove old entries, you have a memory leak with extra steps. "TTL on read" is not enough - if users stop requesting a key, that entry stays forever.

Use `cachetools.TTLCache` or similar if you don't want to roll your own. Better yet, if the cache is big enough to matter, put it in Redis where you can set `EXPIRE` and forget about it.

## Bug #4: PyMuPDF documents that never closed

Service B was the PDF processing service. It used PyMuPDF (`fitz`) to render pages and extract text. The endpoints looked like this:

```python
@app.post("/parse_pdf")
async def parse_pdf(file: UploadFile):
    content = await file.read()
    doc = fitz.open(stream=content, filetype="pdf")

    pages = []
    for page_num in range(len(doc)):
        page = doc[page_num]
        text = page.get_text()
        pix = page.get_pixmap(dpi=300)
        image = pix.tobytes("png")
        pages.append({"text": text, "image": image})

    return {"pages": pages}
```

No `doc.close()`. No context manager. No `try/finally`.

PyMuPDF wraps a C library. `fitz.open()` allocates memory in C for the document structure, page data, fonts and images. `doc.close()` frees it at a point you choose. Without it, that memory stays until Python drops the last reference to `doc`.

In a function like this one, that usually happens when the function returns. Opening 40 PDFs in a loop without closing them didn't grow memory in PyMuPDF 1.23.26, 1.24.14, 1.26.0 or 2.3. It becomes a problem when something else keeps `doc` alive, such as a cache, a background task or a stored exception.

The endpoint also does something `close()` can't fix. It keeps the PNG of every page in `pages` until the response is sent, so a long PDF needs more memory than a short one. One A4 page at 300 DPI is about 26MB before PNG compression.

### The fix

Two changes: proper resource cleanup, and parallel OCR with controlled concurrency.

```python
@app.post("/parse_pdf")
async def parse_pdf(file: UploadFile):
    content = await file.read()
    doc = fitz.open(stream=content, filetype="pdf")
    try:
        pages = []
        for page_num in range(len(doc)):
            page = doc[page_num]
            text = page.get_text()
            pix = page.get_pixmap(dpi=300)
            image = pix.tobytes("png")
            # Explicitly free the pixmap
            pix = None
            pages.append({"text": text, "image": image})
        return {"pages": pages}
    finally:
        doc.close()
```

This was applied to all four endpoints in the service: `/parse_pdf`, `/process_clauses`, `/process_clauses_sync`, and `/extract_links`.

We also added parallel strip processing for OCR (controlled by feature flags):

```python
import os
from concurrent.futures import ThreadPoolExecutor

ENABLE_PARALLEL_OCR = os.getenv("ENABLE_PARALLEL_OCR", "false").lower() == "true"
STRIP_OCR_WORKERS = int(os.getenv("STRIP_OCR_WORKERS", "8"))

def process_page_strips(page, strips):
    if not ENABLE_PARALLEL_OCR:
        return [ocr_strip(page, s) for s in strips]

    with ThreadPoolExecutor(max_workers=STRIP_OCR_WORKERS) as pool:
        futures = [pool.submit(ocr_strip, page, s) for s in strips]
        return [f.result() for f in futures]
```

### The deployment

We didn't flip everything on at once:

1. Deploy with `ENABLE_PARALLEL_OCR=false` - just the `doc.close()` fixes
2. Monitor memory for 24 hours
3. Bump resource limits from `4Gi` to `6Gi` to accommodate parallel processing headroom
4. Enable parallel OCR: `ENABLE_PARALLEL_OCR=true`

Memory dropped from a steady 4GB to a stable 1.8GB, a 55% reduction. Given the test above, I wouldn't credit all of that to `close()`.

### The lesson

**C extension libraries manage their own memory.** Python's garbage collector doesn't know how much memory the C side is holding. If the library provides a `close()`, use it. If it supports context managers, use `with`. And always wrap C-heavy processing in `try/finally`.

## The combined impact

Here's the before and after across both services:

| Issue | Before | After |
|-------|--------|-------|
| Unawaited coroutines | Audit and vector store writes skipped | Writes run |
| MongoClient per call | 5–15 new connections per request | 1 pooled |
| Stale cache entries | Up to 200MB unbounded | Cleaned every 60s |
| PyMuPDF documents | 4GB+ | Stable at 1.8GB |

Service A went from daily OOMKills to zero restarts. Service B went from crashing every 8–10 hours to running for weeks without a restart.

## How I found them

No fancy tooling. Here's the actual process:

1. **Look at the memory graph.** Linear growth = accumulation leak. Sawtooth that doesn't return to baseline = something from each batch is being kept.

2. **Read the code.** Seriously. I read every function in the hot paths and asked "what gets allocated here that doesn't get freed?"

3. **`grep` for patterns.** Once I found one unawaited coroutine, I searched for the pattern across the entire codebase:

```bash
# Find async functions called without await
rg "^\s+[a-z_]+\(" --type py | grep -v "await " | grep -v "def " | grep -v "#"
```

That only finds bare calls, where the result isn't assigned to anything. It won't find `client = MongoClient(...)`, so search for that by name:

```bash
rg "MongoClient\(" --type py
```

4. **Check warnings.** Enabled `RuntimeWarning` filtering and got 6 unawaited coroutine warnings within the first minute of startup.

5. **Pod status.** `kubectl describe pod` shows `Reason: OOMKilled` and exit code 137 under Last State. It doesn't show how much memory the pod was using, so get that from your memory graph. To print only the last termination:

```bash
kubectl get pod your-pod -n your-namespace \
  -o jsonpath='{.status.containerStatuses[*].lastState.terminated}'
```

## A checklist for your services

If you're running Python services on Kubernetes and seeing memory growth, check these in order:

- [ ] **MongoClient instantiation.** `grep -rn "MongoClient(" your_code/` - if it appears in more than one place (especially inside functions, not module level), you probably have a leak.
- [ ] **In-memory caches without eviction.** Any `dict` that grows with usage and has no `del` or size cap is a leak. `TTLCache`, `LRU`, or `maxsize` - pick one.
- [ ] **C extension resources.** PyMuPDF, Pillow, lxml, pdfplumber - anything that wraps C needs explicit `close()` or `with` statements.
- [ ] **Large objects in exception handlers.** If your `except` block captures the full traceback and logs the local variables, those locals (which may include entire documents) are pinned until the log entry is flushed.
- [ ] **Background tasks holding request data.** If `asyncio.create_task()` captures a closure over request objects, those objects live until the task completes.

Search your logs for `was never awaited` too. It won't explain the memory growth, but it means some work is being skipped.

## Final thought

None of these bugs produced an error or a stack trace, and the one warning was buried. The services ran *fine* - they just got slower and slower until Kubernetes killed them, then they restarted and the cycle began again.

Memory leaks in garbage-collected languages are not the "forgot to call `free()`" kind. They're the "I'm holding a reference I didn't know about" kind. The GC is doing its job perfectly - it's keeping alive exactly what you told it to.

You just told it wrong.
