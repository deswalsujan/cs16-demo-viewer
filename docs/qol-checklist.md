# Quality-of-life checklist

A list of things to try on any interactive web app, by hand or in a headless browser, to find what surprises a user. Written for the CS 1.6 demo viewer's review of 1 Dec 2026 (Sujan's brief), kept general so it works on other projects. Each line is something to do and what to watch for. Report only what you saw happen, with the steps to repeat it.

How to use it: open the app the way a first-time user would, then go through each section with the app in a normal working state (something loaded, something playing). Note the steps, what you expected and what happened. Rank the findings by how often a user would hit them in ordinary use, not by how bad they look.

## 1. Menus, pop-ups and panels
- Open every menu, pop-up, dropdown, card and side panel once. Does each one have a visible way to close it?
- With each one open, click outside it: on the main view, on a list, on a button, on the timeline. Does the click only close it, or does it also act on what's under it?
- The same with a right-click, and with a middle click.
- Press Escape in each one. Does it close? Does a second Escape do something else (leave full screen, clear a field)?
- Open one menu, then click the button of another. Do both stay open, or does the first close?
- Open a menu and resize the window, scroll, or switch tab. Does it stay attached to its button?
- After a menu closes, is the first ordinary click handled normally?

## 2. Keyboard
- List the app's shortcuts (help page, code). Press each one in each main state (playing, paused, a list focused, a menu open).
- Type in every text field (search, rename, number boxes). Do letters, Space, digits and arrows go to the field only, or do they also fire shortcuts?
- Click a button, then press Space and Enter. Does the button fire again (browser default), or does the app's own shortcut run, or both?
- Click a checkbox, slider or select, then press the arrow keys and Space. Which one gets them: the control or the app?
- Tab through the page. Is the focus visible? Does the order make sense? Can you get stuck?
- Hold a key down. Does auto-repeat do something sensible?
- Shortcuts with modifier keys (Cmd/Ctrl+F, Cmd/Ctrl+C, Cmd/Ctrl+R): does the app swallow the browser's own?
- Each of the app's single-key shortcuts with Cmd, Ctrl or Alt held (Cmd/Ctrl+1 to 9 to switch tabs, Cmd/Ctrl+F, Cmd/Ctrl+Z, Cmd+←): the browser's shortcut should run and the app's should not.
- Click into an editable label (a name, a title), then press a shortcut key at once: does the key overwrite the label, and is that saved when you click away?
- After a screen changes (a start screen, a picker, a dialog), where is the focus? Do Space, Enter, Escape and typing do what that screen invites?

## 3. Mouse and touchpad
- Scroll the wheel over each scrollable list, over the main view, over the timeline, over a slider and over a select. Does the right thing scroll or zoom, and only that?
- One wheel notch, and a sideways two-finger swipe on a touchpad, over each view: does either change the view's mode (leave a followed camera, reset a zoom)? Touchpad users do this by accident all the time.
- Scroll a list to its end and keep scrolling. Does the page or the view behind it move (scroll chaining)?
- Double-click buttons, list rows, the view and text. Does a double-click act twice, select text, or zoom? Does a double-click on a row that opens something open it twice?
- Right-click everywhere. Is there an app menu, the browser's menu, or both? Does a right-click also do a left-click's job?
- Click the things in the main view a user would expect to pick (a player, a marker, an object) in every camera or mode, not only the one where it works.
- Drag on the view, on the timeline, on a slider, and out of the window while dragging. Release outside the window. Is the drag stuck?
- Drag a file onto the page, and drag text or an image from the page.
- Hover everything that looks clickable. Is there a tooltip? Does the cursor change? Is a disabled control shown as disabled?

## 4. The timeline, playback and seeking
- Click the timeline while playing, while paused, with a menu open, with a list row picked.
- Drag across the timeline. Does the view follow? Does playback resume where it was?
- Seek to the very start and very end. Seek past the end with keys.
- Change speed, then seek, then pause. What's kept?
- What happens at the end of the content: stop, loop, a message? Press Play there: where does it start again?
- Markers on the timeline that do something of their own when clicked: measure how much of the timeline's width is within their click distance. Does an ordinary click to seek land on one?

## 5. Lists and selection
- Click a row, then another, then the same one twice. Is the picked row clear? Does a second click undo it?
- Switch tabs and back. Is the scroll position and the picked row kept?
- Does the list follow playback (auto-scroll)? Does that fight with the user scrolling it by hand?
- Click row after row down a list whose rows open details: when one opens and another closes above it, does the list move under the mouse, so the next click hits something else?
- The same piece of information shown in two places: do they agree, and is one of them needed?

## 6. Opening, reopening and switching content
- Open one item, then another (the app's own "open another" button, drag and drop, a file picker).
- What carries over (view, camera, speed, tab, filters, picked row, scroll, volume, panel sizes), and what resets? Is each one what a user expects?
- Open the same item again. Open an item that fails. Open several at once.
- Is the last search or filter still there on the "open another" screen, and does it hide everything but the item already open?
- Does a list that searches act on Enter and the arrow keys?
- Cancel a file picker. Pick nothing. Pick the wrong kind of file.

## 7. Remembered between visits
- Change every setting, reload the page. What's kept? What should be?
- Open the app in a second tab at the same time. Do the two fight over saved settings?
- Clear the saved data with the app's own button. Is everything back to a first visit?

## 8. Loading, waiting and errors
- Watch what the screen shows while something loads: a progress bar, a spinner, a frozen page? Can you click things that aren't ready?
- Make each loading step fail (missing file, broken file, no network, denied permission). Is the message plain, and does it say what to do next?
- Is a message that disappears on a timer readable in time? Can it cover something important?
- Do errors stay after the cause is gone? Is one message shown twice in two places?
- A note that explains a mode ("T leaves it"): does it go away when the mode ends, or stay up, now wrong?

## 9. Window size and screen
- The smallest window the app claims to support, and a very large one (2560 px and wider). Anything cut off, overlapping, wrapped onto two lines or too small to read?
- Resize while something plays. Does the layout follow without a reload?
- Full screen in and out, with the app's button and with the browser's own (F11, Esc). Does the layout come back?
- Zoom the browser to 80% and 150%.
- A second screen with another pixel density.

## 10. First-time user
- Open the app with no saved data. Is the first step obvious?
- What does each unfamiliar word or icon mean? Is there a tooltip or a help line?
- What can you do by accident that you can't undo?

## 11. Free exploration
- Use the app for its real purpose for ten minutes and note every pause where you weren't sure what would happen, and every time something happened you didn't ask for.
