# Bible reading guide

An interactive chart of the 73 books of the Catholic Bible, arranged by what each book presupposes. Each book sits below the books it depends on. A gold line means "read first"; a dashed vermilion line means "helps to have read".

Open `index.html` in a browser. It needs no build step or server; the fonts load from Google Fonts.

## What it does

- Select a book to see a summary, the reason for each link (with Douay-Rheims references), the whole chain of books to read before it, and the books it leads to.
- Mark books as read. Books whose prerequisites are all read are highlighted as ready. Marks are kept in the browser's local storage.
- A suggested route in twelve stages keeps every "read first" link in order.
- Switch between Douay-Rheims and modern book names.

## Editing

The page is built from the files in `src/`:

- `data.js`: the books, their descriptions, their links (`req` is read first, `rec` is helps to have read) and the suggested route.
- `layout.js`: each book's grid position, and routing hints for the long lines.
- `route.js`: draws the lines along the gaps between the cards.
- `template.html`: the page itself.

After editing, run with Node.js:

```
node src/check.js   # checks the book count, cycles, route order and line crossings
node src/build.js   # writes index.html
```

## Conventions

- Canon: the 73 books listed by the Council of Trent, Session IV (D 784).
- Names, chapter counts and references follow the Douay-Rheims. Psalms use the Vulgate numbering, with the Hebrew number in brackets.
- Reading times assume 200 words a minute on the word counts of modern English translations.
