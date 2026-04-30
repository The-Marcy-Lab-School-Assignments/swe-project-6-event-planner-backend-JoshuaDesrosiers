**1. What did you ask the AI to help you with, and why did you choose to use AI for that specific task?**

I asked AI to help me seed the data, given the `README.md` and the example from the bookmark maker I tasked it to:

`Generate seeded content for the Event Planner Backend given the project scope and demands as described in the README.md using the seed.js file from the bookmark maker as the template`

I gave it this task simply because generative AI is good at generating stock or placeholder data and the stakes & error margin for utilyzing AI to do such a task was low.

**2. How did you evaluate whether the AI's output was correct or useful before using it?**

First, I would do a visual check to make sure imports and exports align with my file structure. I would also ensure there are no hallucinations or unnecessary additions. Then, I would test the code by executing it to confirm it works with the code I already have in place.

**3. How did what the AI produced differ from what you ultimately used, and what does that tell you about your own understanding of the problem?**

When I tasked AI with refactoring my codebase for one of my models, I noticed that it used `module.exports = {...}` syntax. It also used more generic function names like `find` or `list` instead of overly specific ones. This made sense, since when importing the model we would call something like `eventModel.find`, which is far less redundant and more intentional than `eventModel.findEvent`, as it avoids stating the obvious about what we are finding.


**4. What did you learn from using AI in this way?**

AI is trained on quality code and understands best practices. While it may not always write the correct code, syntactically we can expect it to follow these practices, using concise, appropriate comments and consistent naming conventions. By mirroring AI’s coding style, I can improve my own by using intentional naming, concise comments, and consistent spacing.

(using AI to modify my AI DOCUMENTATION and fix grammar too lol)
