# Roadmap

What there is, what comes next, and why some things are the way they are. For what changed when, see the [changelog](https://neoteric-ui.haikalakif.com/changelog).

## Now

72 components in six kinds: surfaces, navigation, forms, data, feedback and showpieces. The names and props can still change until version 1.

## Next

- **Ready-made screens**, such as a music app or a dashboard, made of the components.
- **An example that connects [Glass Chat](https://neoteric-ui.haikalakif.com/docs/glass-chat) to a real AI.**
- **More phones.** The tests run in three browsers on a computer. Reports from real devices are very welcome.
- **More charts**: bars and areas.

Do you want to build one of these? [Open an issue](https://github.com/HaikalAkif/neoteric-ui/issues/new/choose) first, so that nobody builds it twice.

## Before version 1

- Names and props that stay.
- A second look at dark glass over very bright pictures, which turns yellow into brown.

## Why it is made this way

**The glass bends a backdrop that you give it.** A web page cannot read the pixels behind an element. So a scene owns the backdrop and draws it, and the glass can bend it in every browser that has WebGL2. The price: a pane over page text shows the backdrop, not the text.

**One drawing context for the whole page.** Browsers allow only a few WebGL contexts at once. All panes share one, and the result is copied into each.

**No dependencies.** The code lands in your project, so everything that it needs would land there too.

**You copy the source, and there is no npm package.** Glass is a matter of taste, and you should be able to change all of it.
