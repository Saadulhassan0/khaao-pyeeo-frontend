
// Reusable temporary page for modules not yet implemented.
// The title is supplied as a prop so the same component
// can be used for different upcoming sections.

export default function ComingSoonPage({ title }) {
  return (
    <main className="container page-section">
      {/* Display the name of the upcoming module. */}
      <h1 className="section-title">{title}</h1>

      {/* Explain that this section will be developed later. */}
      <p>
        This module will be implemented in the next development stage.
      </p>
    </main>
  );
}
