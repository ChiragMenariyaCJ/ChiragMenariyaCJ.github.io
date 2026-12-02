# Cyber With CJ

A structured, hands-on cybersecurity curriculum covering networking, Linux, web
and API security, penetration testing, Active Directory, tools, cheatsheets, and
authorised labs. Learners can take a four-week foundations sprint or follow the
complete 26-week path.

Read the published site at **[cyberwithcj.com](https://cyberwithcj.com)**.

## Contents

- [Learning path](docs/learning-path.md)
- [Study guide](docs/study-guide.md)
- [Glossary](docs/glossary.md)
- [Official resources](docs/resources.md)
- [Portfolio](docs/portfolio/index.md)
- [About](docs/about.md)
- [Networking](docs/networking/index.md)
- [Linux](docs/linux/index.md)
- [Web security](docs/web-security/index.md)
- [API security](docs/api-security/index.md)
- [Penetration testing](docs/penetration-testing/index.md)
- [Active Directory](docs/active-directory/index.md)
- [Tools](docs/tools/index.md)
- [Cheatsheets](docs/cheatsheets/index.md)
- [Labs](docs/labs/index.md)
- [Visitor counter](docs/visitor-counter.md)
- [Work in progress and bug reports](docs/work-in-progress.md)

## Run locally

The site is built with [MkDocs Material](https://squidfunk.github.io/mkdocs-material/),
with an optional shared React frontend that enhances the desktop navigation and
the Learning Path. See [RUNNING-LOCALLY.md](RUNNING-LOCALLY.md) for installation,
live preview, and strict build instructions. The full local preview uses Node.js
24 and an active Python virtual environment.

```powershell
npm ci
npm run build:frontend
python -m pip install -r requirements.txt
python -m mkdocs serve --strict
```

Run the MkDocs commands alone on a clean checkout to preview the site with the
normal Material menus and the complete static roadmap.

## Visitor counter

The homepage includes a **People who opened this site** counter immediately
after the Labs cards. It records an approximate site visit (at most one count
per browser every 24 hours) through the external
[CountAPI](https://countapi.mileshilliard.com/) service. The count is stored by
that service, not in the generated `site/` folder, so rebuilding MkDocs,
relaunching the site, or pushing normal content changes does not reset it.

The active counter key is the `COUNTER_KEY` constant in
[`docs/javascripts/visitor-counter.js`](docs/javascripts/visitor-counter.js).
Do not generate a new key as part of a build or deployment.

### Reset the counter (owner command)

Resetting is an explicit key rotation. From the repository root, run:

```powershell
pwsh -File .\scripts\reset-visitor-counter.ps1 -ConfirmReset
# Windows PowerShell 5.1: powershell -ExecutionPolicy Bypass -File .\scripts\reset-visitor-counter.ps1 -ConfirmReset
```

Review the changed key, then commit and push it so GitHub Pages deploys the new
counter:

```powershell
git add docs/javascripts/visitor-counter.js
git commit -m "Reset visitor counter"
git push
```

The script is the supported reset path for this site. It leaves the old remote
counter intact and starts a fresh counter with the next deployment; ordinary
builds never rotate the key. CountAPI keys are long-lived, so rotating the
active key is safer than mutating the old public value. Because GitHub Pages is
static, the browser-facing
counter key is necessarily public, so this is an owner-controlled operational
reset rather than a security boundary. A cryptographically owner-only reset
would require an authenticated server or worker instead of static Pages. The
number is an approximate visit signal, not a guarantee of unique human
visitors.

## Activate bug report emails

The Work in Progress page sends reports and screenshots to the site owner
through [FormSubmit](https://formsubmit.co/documentation). Before relying on
the form, submit a test from the hosted page and confirm the activation email.
After activation, send another test to verify the screenshot attachment.
[FormSubmit discards attachments submitted before activation](https://formsubmit.co/help).

The confirmation email includes an alternative endpoint. Replace the email
address in the form action with that endpoint ID to hide it from the published
page source.

## Scope and responsible use

These notes are for education and defensive security work. Follow the
authorisation and scope requirements on each page, and test only systems you own
or have explicit permission to assess.

The site source is available under the [MIT License](LICENSE).
