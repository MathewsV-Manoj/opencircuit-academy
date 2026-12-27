# AI use and transparency

OpenCircuit Academy is maintained by a human author, Mathews V Manoj, and uses AI tools as drafting and coding assistants. This page explains what that means for learners and contributors.

## Disclosure for the existing site

- **Code, lessons and documentation:** substantial parts of the initial website (the single-page app, simulators, lesson text, quizzes, worked examples, project guides and documentation) were drafted with Anthropic's Claude under the maintainer's direction and then reviewed and edited by the maintainer.
- **Visual assets:** the logo, app icons and social preview image were created for this project. Diagrams and simulator canvases are drawn in code.
- **Responsibility:** the maintainer is responsible for the published material, including technical accuracy, safety notes, licensing and corrections. AI tools are not authors, reviewers or credited contributors.
- **No runtime AI:** the website does not call an AI model, send learner data to any AI service, or run a chatbot. It is static files plus local browser JavaScript.

Because content is reviewed by one person, it can still contain mistakes. If something is wrong or unclear, please [open an issue](https://github.com/MathewsV-Manoj/opencircuit-academy/issues) with the page URL and a short description.

## Policy for contributions

AI assistants are allowed as tools, but the contributor remains accountable for the change.

1. **Disclose substantive AI assistance** in the pull request description (for example: “Lesson draft written with an AI assistant, equations and simulation checked by me”). Small autocomplete or spelling fixes do not need a note.
2. **Verify before submitting.** Run `npm test`, check numerical answers independently, run code and simulators, and confirm that any facts or references are accurate. Do not submit unreviewed AI output.
3. **Do not paste copyrighted material.** AI tools can reproduce text, images, code or diagrams from their training data. Only contribute material you created or that has a compatible licence, and cite sources where relevant.
4. **Keep the learner first.** Avoid bulk generated pages that add no learning value, repeat existing explanations or read as filler. One clear explanation beats ten verbose ones.
5. **Safety matters.** Never use an AI tool as the only check for a circuit involving mains voltage, large currents, lithium batteries, moving machinery or other hazards. Label hazardous procedures clearly and follow the safety guidance in the [project handbook](project-handbook.md).
6. **Credit people, not tools.** Contributors are credited as people. Do not list AI tools as authors, co-authors or GitHub contributors.

Maintainers may decline contributions that appear to be unverified AI output or that do not follow this policy.
