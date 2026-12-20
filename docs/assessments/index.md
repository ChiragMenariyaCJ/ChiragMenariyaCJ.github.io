---
template: security.html
title: PTAS case study
description: How Chirag Menariya built a human review step into an MSc security assessment tool and documented its limits.
---

# Security assessments

## PTAS — keeping a reviewer in control

**MSc project · University of Hertfordshire · Authorised lab**

I built the AI-Powered Penetration Testing Assist System (PTAS) to answer a reporting question. When a tool flags a service, how can the reviewer tell what the scanner actually observed and what a language model inferred?

[Review the project on GitHub](https://github.com/ChiragMenariyaCJ/AI-Powered-Penetration-Testing-Assist-System){ .md-button .md-button--primary }

### What I built

I used FastAPI and SQLAlchemy with MariaDB to organise lab results. Nmap supplied the observations. A local Qwen model running through Ollama suggested follow-up questions for the reviewer.

| Stage | Evidence and decision |
| --- | --- |
| Scope | Check that the requested target belongs to the permitted lab. |
| Observation | Preserve the scanner result so the reviewer can compare it with the suggestion. |
| Review | Apply scope and safety rules. Recommendations remain `PENDING_APPROVAL` and never run automatically. |
| Reporting | Produce HTML for human review and JSON for further analysis. |

## Review a sample observation

This interactive example uses synthetic data. It runs entirely in your browser.

<div id="review" markdown>

**LAB-01 · Service inventory**

The scanner recorded a service version. The lab inventory contains no patch records. An AI suggestion flags a possible issue.

</div>

## What the evidence supports

A reported service version can justify further investigation. It cannot establish the patch history of that particular installation. I would record the observation, the unanswered question and the evidence needed to resolve it before assigning impact.

This case study covers the design of an assessment tool. A completed penetration test would also need manually validated findings, evidence of impact and retest results.

## Practice materials

These are reusable resources for authorised labs.

- [Guided exercises](../labs/guided-labs.md)
- [Assessment report template](../labs/report-template.md)
- [Validation and reporting guide](../penetration-testing/validation-reporting.md)

[Download CV (PDF)](../Chirag-Menariya-CV.pdf){ download } · [More projects](../portfolio/index.md#selected-work) · [Contact me on LinkedIn](https://www.linkedin.com/in/chirag-menariya/)
