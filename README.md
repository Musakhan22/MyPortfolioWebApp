# Moosa Khan · Portfolio

The personal portfolio of Moosa Khan, a mobile app engineer who builds iOS and Android apps with React Native and Flutter. It's a fast, dark-themed site with no framework, and it fills its own project list from GitHub.

**Live site:** [moosakhan-dev.vercel.app](https://moosakhan-dev.vercel.app)

![Portfolio home page on desktop](assets/images/screenshots/desktop.jpg)

## Features

- Projects added to GitHub show up on the site automatically
- Reads each repo's README for a screenshot, intro and key features
- Draws a phone mockup for any project without a screenshot
- Dark design with a phone showcase hero and an experience timeline
- Working contact form that sends messages by email (Web3Forms)
- Fully responsive, with smooth scroll animations that respect reduced-motion settings
- Plain HTML, CSS and JavaScript: no build step, no dependencies

## Screenshots

| Desktop | Mobile |
| --- | --- |
| <img src="assets/images/screenshots/desktop.jpg" alt="Desktop view" width="560"> | <img src="assets/images/screenshots/mobile.jpg" alt="Mobile view" width="220"> |

## Tech stack

| Part | What it uses |
| --- | --- |
| Pages | HTML5, CSS3 (custom properties, grid, flexbox), vanilla JavaScript |
| Fonts | Bricolage Grotesque (headings), Instrument Sans (text) from Google Fonts |
| Icons | Font Awesome 6 |
| GitHub projects | A Vercel serverless function (`api/projects.js`) on Node.js |
| Contact form | [Web3Forms](https://web3forms.com) |
| Hosting | [Vercel](https://vercel.com), redeployed on every push to `main` |

## Project structure

```
My-Portfolio/
├── index.html               Home page: hero, about, experience, projects
├── contact.html             Contact page with the email form
├── api/
│   └── projects.js          Vercel function that lists GitHub projects
├── js/
│   ├── main.js              Sticky header and scroll animations
│   └── github-projects.js   Builds the "My work" cards and phone mockups
├── css/
│   ├── style.css            Colors, fonts, hero, about, timeline, footer
│   ├── navbar.css           Header and navigation
│   ├── featured.css         Featured projects and "My work" cards
│   └── contact.css          Contact page
└── assets/
    ├── cv/                  Downloadable CV (PDF)
    └── images/              Profile photo, project art, screenshots
```

## How projects appear automatically

The **My work** section isn't written by hand. When someone opens the site:

1. `js/github-projects.js` asks `/api/projects` for the list.
2. `api/projects.js` searches GitHub for public repos on **Musakhan22** that have the topic `portfolio`.
3. For each repo it reads the README and picks out:
   - the first screenshot (status badges are skipped)
   - the first paragraph, as an intro
   - up to 3 bullet points, from a `## Features` section if there is one
4. The page draws a card for each repo, with tags from its language and topics, a **Code** link, and a **Live demo** link if the repo has a website set.
5. Projects without a screenshot get a phone mockup in the same style as the featured apps, with a color picked from the project's name.

Vercel keeps the list for an hour, so a newly tagged repo appears within about an hour. If nothing is tagged, the section stays hidden.

### Add a project to the site

1. Open the repo on GitHub and make sure it's **public**.
2. Click the ⚙️ next to **About**.
3. Add a short **Description**, and put the live link in **Website** if there is one.
4. Under **Topics**, add `portfolio`, plus any tech you want shown as tags (for example `flutter`, `react-native`, `firebase`).
5. Save. That's it.

To remove a project, delete the `portfolio` topic.

### Make a project card look its best

Give the repo's README this shape:

```markdown
# Project Name

One or two sentences on what the app does and who it's for.

![App screenshot](screenshots/home.png)

## Features
- The most important thing it does
- The second most important thing
- The third
```

## Run it locally

You only need a browser. Clone the repo and open `index.html`:

```bash
git clone https://github.com/Musakhan22/MyPortfolioWebApp.git
cd MyPortfolioWebApp
open index.html        # macOS; on Windows use: start index.html
```

When opened as a file, the "My work" section loads straight from GitHub instead of through `/api/projects`.

To run it exactly like the live site, including the API function, use the Vercel CLI:

```bash
npm i -g vercel
vercel dev
```

Then visit http://localhost:3000.

## Deploy

The site is hosted on Vercel and connected to this repo, so every push to `main` goes live in about a minute.

To deploy your own copy:

1. Push the code to a GitHub repo.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
3. Leave every setting as it is (there's no build step) and click **Deploy**.

### Environment variables (optional)

| Name | Why |
| --- | --- |
| `GITHUB_TOKEN` | Raises GitHub's limit from 60 to 5,000 requests an hour. Worth adding once more than about 10 repos are tagged. A fine-grained token with read-only access to public repos is enough. |

Add it in Vercel under **Settings → Environment Variables**, then redeploy.

## Contact form

The form on `contact.html` sends messages to Moosa's inbox through Web3Forms. The access key in the page is meant to be public. Web3Forms only delivers to the email it was set up with. If the site moves to a new address, update the website URL in the Web3Forms dashboard too.

## Make it your own

- **Colors and fonts:** change the variables at the top of `css/style.css` (`--bg`, `--accent`, `--font-display` and so on).
- **Text:** edit `index.html` directly. The About, Experience and Featured sections are plain HTML.
- **GitHub account or topic:** change `GITHUB_USER` and `TOPIC` at the top of `api/projects.js` and `js/github-projects.js`.
- **CV:** replace `assets/cv/moosa-khan-cv.pdf`.

## Contact

- Website: [moosakhan-dev.vercel.app](https://moosakhan-dev.vercel.app)
- LinkedIn: [moosa-khan-mobile-app-engineer](https://www.linkedin.com/in/moosa-khan-mobile-app-engineer)
- GitHub: [@Musakhan22](https://github.com/Musakhan22)

## License

Released under the [MIT License](LICENSE).
