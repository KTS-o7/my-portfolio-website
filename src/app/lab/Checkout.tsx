"use client";

import Guide from "./Guide";
import Simulation from "./Simulation";
import s from "./checkout.module.css";

const steps = [
  {
    title: "You’re buying a ₹500 book",
    body: "The shop keeps orders, stock and wallet balances in separate databases. You have ₹800 in your wallet. What could go wrong if the shop charges you before checking stock?",
    action: "Pay first",
    status: "Ready to check out",
    records: ["No order", "Unchecked", "₹800"],
  },
  {
    title: "The book sold out",
    body: "Billing saved the charge, then Stock found no copies left. You lost ₹500 and have no order. Rewind and try the same purchase with a coordinator that checks all three databases first.",
    action: "Rewind and check first",
    status: "Charged without an order",
    records: ["No order", "0 copies", "₹300"],
  },
  {
    title: "Phase 1 · Prepare",
    body: "The coordinator asks each database if it can make its change. A yes means it promises to stay ready. Stock says no. Even though Billing said yes, your balance is still ₹800.",
    action: "Cancel the purchase",
    status: "Coordinator asks for votes",
    records: ["No order", "0 copies", "₹800"],
    votes: ["Yes", "No", "Yes"],
  },
  {
    title: "Phase 2 · Abort",
    body: "One no was enough. The coordinator tells everyone to discard the pending changes. Your money is safe. What happens when the shop gets one more copy?",
    action: "Restock and try again",
    status: "Cancelled together",
    records: ["No order", "0 copies", "₹800"],
  },
  {
    title: "Phase 1 · Everyone is ready",
    body: "Stock can now set aside the last copy. All three have promised to save their changes if asked. Look at your wallet before you confirm.",
    action: "Confirm the purchase",
    status: "Coordinator has three yes votes",
    records: ["No order", "1 copy", "₹800"],
    votes: ["Yes", "Yes", "Yes"],
  },
  {
    title: "Phase 2 · Commit",
    body: "The coordinator records one decision and tells all three databases to save. You paid ₹500, the last copy is yours and the order exists. Now try delaying Billing until the coordinator runs out of time.",
    action: "Try a late vote",
    status: "Order confirmed",
    records: ["Order saved", "0 copies", "₹300"],
  },
];

const databases = [
  ["Orders", "Save order"],
  ["Stock", "Reserve 1"],
  ["Billing", "Debit ₹500"],
];

export default function Checkout() {
  return (
    <Guide steps={steps}>
      {(index, sandbox) => {
        if (sandbox) return <Simulation />;
        const { records, status, votes } = steps[index];
        return (
          <div className={s.receipt}>
            <div className={s.item}>
              <svg
                aria-hidden="true"
                viewBox="0 0 44 50"
                stroke="var(--ink)"
                strokeWidth="1.6"
                strokeLinejoin="round"
                fill="var(--bg)"
              >
                <path d="M4 12 31 3l9 5v31l-27 9-9-6Z" />
                <path
                  d="M4 12 13 17 40 8v31l-27 9V17L4 12Z"
                  fill="var(--wash)"
                />
                <path d="M7 12 31 5M10 14l24-8M19 23l15-5M19 27l9-3" />
                <path
                  fill="var(--accent)"
                  stroke="none"
                  d="M22 11 24 17l2-3 4 1-3-6Z"
                />
              </svg>
              <strong>1 × Book</strong>
              <span>₹500</span>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Database</th>
                  <th>Task</th>
                  <th>Saved state</th>
                  {votes && <th>Vote</th>}
                </tr>
              </thead>
              <tbody>
                {databases.map(([name, task], i) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    <td>{task}</td>
                    <td>{records[i]}</td>
                    {votes && (
                      <td className={votes[i] === "No" ? s.alert : undefined}>
                        {votes[i]}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={s.status}>{status}</p>
          </div>
        );
      }}
    </Guide>
  );
}
