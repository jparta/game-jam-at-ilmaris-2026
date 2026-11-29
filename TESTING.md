# Testing

How the agent tests the site and the experiences.

## Running the site locally
- Start the local server with the "jam-site" configuration in .claude/launch.json (port 5173). The selection page is at http://localhost:5173/site/src/index.html.
- Add `?unlock-all` to the selection page's address to unlock every square.

## Fresh copies and settings
- The selection page loads a fresh copy of an experience every time one is opened. A page opened directly can be a cached older copy: reload it with Ctrl+Shift+R.
- The prototypes' settings reset on every reload, so a test starts from the defaults unless settings were pasted.

## Testing an experience inside the selection page
An opened experience runs inside a frame (an iframe) within the selection page. A test script normally reaches only the outer page. Because the frame and the page come from the same site, a script on the selection page can still reach into the frame, read the experience's state and call its functions:

```js
const experienceWindow = document.querySelector("iframe").contentWindow;
experienceWindow.eval("snakes.length");
```

## Fast simulation
To see how an experience behaves over time, run it faster than real time instead of watching it:
1. Stop the page's own drawing loop: `window.requestAnimationFrame = () => 0`.
2. Call the experience's own `update(1/60)` in a loop, once per simulated frame (60 per simulated second).
3. Read the state afterwards.

Timing that an experience measures with the real clock (for example, how long ago a key was released) does not move forward in the fast loop. Set such values by hand in the test.

Sixty one-minute Snake games run in about 12 seconds. To compare settings, run many games per setting (for example 30) and compare averages.

## Seeing movement in a still image: trails
To see how things move without recording video, draw a trail behind each moving thing and take a screenshot:
1. Every 50 milliseconds, store each moving thing's position.
2. Wrap the page's draw function so that, after drawing, it also draws each stored path as a thin line, one color per role (for example red for leaders, blue for followers).
3. Let it run, then take a screenshot.

Zigzags, sharp corners and smooth curves show up in the trails.

## Numbers are not enough for how things look
A numeric log can be correct and still miss how something looks; for example, a sudden sharp turn. When the question is how something looks or feels, check it visually too: trails, or screenshots taken a short time apart.
