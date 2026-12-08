import Link from "next/link";

export const metadata = { title: "Venture Innovation Challenge | Agentic Income", description: "Build and validate one AI-native enterprise in 14 days." };

const missions = ["Design a one-person enterprise", "Create a usable digital product", "Build an accessible storefront", "Establish a specialized AI team", "Validate demand with five customer interviews", "Simulate checkout and fulfillment"];

export default function VentureChallenge() {
  return <main className="mx-auto max-w-4xl px-6 py-20">
    <p className="text-sm">Agentic Income · Venture Innovation Programme</p>
    <h1 className="mt-4 text-5xl font-semibold tracking-tight">Build an enterprise you can actually run.</h1>
    <p className="mt-6 text-xl">One customer problem. One useful product. One governed AI team. Fourteen days to build and test your venture.</p>
    <p className="mt-4">Free self-directed challenge · 12–20 hours · Suggested incremental budget €0–30. No purchases required or income guaranteed.</p>
    <section className="mt-12"><h2 className="text-2xl font-semibold">Six missions</h2><ol className="mt-4 list-decimal space-y-3 pl-6">{missions.map(mission => <li key={mission}>{mission}</li>)}</ol></section>
    <section className="mt-12"><h2 className="text-2xl font-semibold">Your deliverables</h2><p className="mt-4">A customer evidence log, costed offer, working sample, storefront, agent authority map and sandbox fulfillment receipt. Bring your own AI; retain ownership of your work.</p></section>
    <section className="mt-12"><h2 className="text-2xl font-semibold">Start building</h2><div className="mt-4 flex flex-wrap gap-6"><Link className="underline" href="/workbench">Open the workbench</Link><a className="underline" href="https://github.com/frankxai/agentic-income-skills">Get the open starter skills</a></div><p className="mt-4">Self-directed only. Mentored pilot enrollment is not yet open. Payments are sandbox-only for challenge exercises.</p></section>
  </main>;
}
