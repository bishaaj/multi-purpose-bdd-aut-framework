
//Accessibility

// WCAG 2.2-focused cypress-axe reporter + command
// axe-core helpUrl points to Deque University by design, so we override the displayed link.

const severityIndicator = {
  minor: "⚪",
  moderate: "🟡",
  serious: "🟠",
  critical: "🔴",
};

// WCAG 2.2 Quick Reference (canonical WCAG resource)
const WCAG_QUICK_REF = "https://www.w3.org/WAI/WCAG22/quickref/";

// Prefer a WCAG link instead of Deque University
function getReferenceLink(violation) {
  // Add a simple search query to help find the relevant criterion quickly
  const q = encodeURIComponent(`${violation.id} ${violation.help}`);
  return `${WCAG_QUICK_REF}?q=${q}`;
}

function extractWcagTags(tags = []) {
  return tags.filter((t) => t.startsWith("wcag"));
}

// --- Pretty Cypress UI log (clickable + highlights nodes) ---
function printAccessibilityViolations(violations) {
  violations.forEach((violation) => {
    const nodes = Cypress.$(
      violation.nodes.map((node) => node.target).join(",")
    );

    const wcagRef = getReferenceLink(violation);

    Cypress.log({
      name: `${severityIndicator[violation.impact] || "⚪"} A11Y`,
      consoleProps: () => violation,
      $el: nodes,
      // Show WCAG reference instead of violation.helpUrl (Deque)
      message: `[${violation.help}](${wcagRef})`,
    });

    violation.nodes.forEach(({ target }) => {
      Cypress.log({
        name: "🛠",
        consoleProps: () => violation,
        $el: Cypress.$(target.join(",")),
        message: target,
      });
    });
  });
}

// --- Terminal report (via cy.task) ---
function pprintAccessibilityViolations(violations) {
  cy.task(
    "table",
    violations.map(({ id, impact, help, nodes, tags }) => ({
      impact,
      rule: id,
      help,
      nodes: nodes.length,
      wcag: extractWcagTags(tags).join(", "),
    }))
  );

  cy.task(
    "log",
    `${violations.length} accessibility violation${
      violations.length === 1 ? "" : "s"
    } ${violations.length === 1 ? "was" : "were"} detected`
  );
}

// WCAG tag presets
const WCAG_TAGS = {
  // Recommended: WCAG 2.2 A + AA
  "2.2-AA": ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"],
  // A only
  "2.2-A": ["wcag2a", "wcag21a", "wcag22a"],
};

Cypress.Commands.add(
  "checkAccessibility",
  { prevSubject: "optional" },
  (subject, options = {}) => {
    const {
      standard = "2.2",
      level = "AA", // "A" | "AA"
      includedImpacts, // e.g. ["critical","serious"]
      skipFailures = true,
      axeOptions = {},
      terminalReport = true,
    } = options;

    const tagKey =
      standard === "2.2" && level === "A" ? "2.2-A" : "2.2-AA";

    const runOnlyTags = WCAG_TAGS[tagKey];

    cy.injectAxe();

    // Safe merge so axeOptions can't accidentally wipe runOnly
    const configured = {
      runOnly: { type: "tag", values: runOnlyTags },
      ...axeOptions,
      runOnly: {
        ...(axeOptions.runOnly || {}),
        type: "tag",
        values: runOnlyTags,
      },
    };

    cy.configureAxe(configured);

    const violationCallback = (violations) => {
      const filtered =
        Array.isArray(includedImpacts) && includedImpacts.length
          ? violations.filter((v) => includedImpacts.includes(v.impact))
          : violations;

      printAccessibilityViolations(filtered);

      if (terminalReport) {
        pprintAccessibilityViolations(filtered);
      }
    };

    cy.checkA11y(subject, null, violationCallback, skipFailures);
  }
);






// // Print cypress-axe violations to the terminal
// const severityIndicator = {
//     minor:    "⚪",
//     moderate: "🟡",
//     serious:  "🟠",
//     critical: "🔴"
// };

//     function printAccessibilityViolations(violations) {
//         violations.forEach((violation) => {
//             const nodes =Cypress.$(
//                 violation.nodes.map((node) => node.target).join(",")
//             );

//             Cypress.log({
//                 name: `${severityIndicator[violation.impact]} A11Y`,
//                 consoleProps: () => violation,
//                 $el: nodes,
//                 message: `[${violation.help}](${violation.helpUrl})`,
//             });

//             violation.nodes.forEach(({ target }) => {
//                 Cypress.log({
//                     name: '🛠', 
//                     consoleProps: () => violation,
//                     $el: Cypress.$(target.join(',')),
//                     message: target
//                 })
//             })
//         })
//     }

// //                  Run console report
// function pprintAccessibilityViolations(violations) {
//     cy.task('table',
//       violations.map(({ id, impact, description, nodes }) => ({
//         impact,
//         description: `${description} (${id})`,
//         nodes: nodes.length,
//       })),
//     );
//     cy.task(
//         'log',
//         `${violations.length} accessibility violation${
//           violations.length === 1 ? '' : 's'
//         } ${violations.length === 1 ? 'was' : 'were'} detected`
//       )
//       // pluck specific keys to keep the table readable
//       const violationData = violations.map(
//         ({ id, impact, description, nodes }) => ({
//           id,
//           impact,
//           description,
//           nodes: nodes.length
//         })
//       )
    
//       cy.task('table', violationData)
//   }

//   Cypress.Commands.add('checkAccessibility',
//     {
//       prevSubject: 'optional',
//     },
//     (subject, { skipFailures = true } = {}) => {
//     cy.injectAxe()
//       cy.checkA11y(subject, null, printAccessibilityViolations, skipFailures);
//     },
//   );