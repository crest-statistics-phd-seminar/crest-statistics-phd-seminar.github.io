# CREST Statistics Junior Seminar

Website for the CREST Statistics Junior Seminar.

## Editing the program

Talks, organizers, and practical information are stored in `_data/seminar.yml`.

Use ISO dates (`YYYY-MM-DD`) for sessions. The next session and the upcoming/past
lists are calculated when Jekyll builds the site, using the Europe/Paris timezone.
Rebuild the site after a session to refresh these lists.

To add a talk, add an entry under the relevant academic year:

```yml
schedule:
  - year: 2026-2027
    sessions:
      - date: "2026-11-09"
        speaker: "Firstname Lastname"
        title: "Talk title"
        room: "ENSAE, room TBA"
        abstract: "Optional short abstract."
```

Use `room_note: "To be confirmed"` when a room is provisional. Each talk and
abstract has a stable link based on its date and speaker name.

### Mathematical formulas

Titles and abstracts support LaTeX through MathJax (loaded from jsDelivr).
Use `$...$` or `\(...\)` for inline formulas, and `$$...$$` or `\[...\]`
for centered equations. For example:

```yml
abstract: >-
  The signal strength $\|\beta^\star\|$ may grow with the sample size.
  We obtain the bound $$\mathbb{E}[\|X\|^2] \leq C.$$
```

Use a YAML block (`>-`, as above) or single quotes for text containing LaTeX.
Double-quoted YAML strings interpret backslashes as escape sequences.

## Local preview

```sh
bundle install
bundle exec jekyll serve
```

## Logo sources

- `assets/img/crest-logo.png`: CREST official logo from `crest.science/wp-content/uploads/2020/06/Logo-Crest-color.png`.
- `assets/img/ensae-logo.png`: ENSAE Paris official logo from `ensae.fr/sites/default/files/Groupe%2012.png`.
