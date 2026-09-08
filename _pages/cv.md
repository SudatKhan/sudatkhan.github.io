---
layout: archive
title: "CV"
permalink: /cv/
author_profile: true
redirect_from:
  - /resume
---

{% include base_path %}

<!-- Optional: upload a PDF to /files/ and uncomment the line below.
[Download PDF version](/files/khan-cv.pdf)
-->

Education
======
* Ph.D. in Astronomy, University of Nevada, Las Vegas, expected TODO
  * Advisor: Dr. Zhaohuan Zhu
  * Star & Planet Formation Group
* B.Sc. in Physics and Astronomy, Stony Brook University, 2024

Research Experience
======
* TODO–present: Graduate Research Assistant
  * University of Nevada, Las Vegas
  * Advisor: Dr. Zhaohuan Zhu
  * Computational astrophysical fluid dynamics and radiation hydrodynamics; planet
    formation, circumplanetary disks, and planet–disk interactions.

* TODO: Undergraduate Researcher
  * Stony Brook University / Flatiron Institute <!-- TODO: confirm which -->
  * Advisor: Dr. Wenrui Xu
  * Hydrodynamics of planet–disk interactions.

* TODO: Undergraduate Researcher
  * Stony Brook University
  * Advisor: Dr. Philip J. Armitage
  * Hydrodynamics simulations of planetary mergers.

Research Interests
======
* Computational astrophysical fluid dynamics and radiation hydrodynamics
* Planet formation and gas accretion onto giant planets
* Circumplanetary disks
* Protoplanetary disks and planet–disk interactions
* N-body simulations and planetary dynamics

Technical Skills
======
<!-- TODO: Replace with what you actually use. Be specific: this section is read
     closely by postdoc committees and internship reviewers. -->
* **Languages:** Python, C/C++, Fortran, TODO
* **Simulation codes:** TODO (e.g. Athena++, FARGO3D, REBOUND, Dedalus)
* **Scientific Python:** NumPy, SciPy, Matplotlib, yt, TODO
* **HPC:** MPI, SLURM, TODO (name the clusters: UNLV Cherry Creek, XSEDE/ACCESS, NASA Pleiades)
* **Tools:** Git, LaTeX, TODO

Awards & Honors
======
<!-- TODO: Fellowships, travel grants, departmental awards, dean's list, scholarships.
     Include the year and the awarding body. Delete this section if empty. -->
* TODO

Teaching & Mentoring
======
<!-- TODO: TA assignments with course numbers and semesters, lab sections,
     guest lectures, students you have mentored. Delete this section if empty. -->
* TODO

Outreach & Service
======
<!-- TODO: Public observing nights, planetarium shows, K-12 visits, journal club
     organizing, department committees, referee work. UNLV has an active outreach
     program, so this section is usually easy to fill. Delete if empty. -->
* TODO

Publications
======
  <ul>{% for post in site.publications reversed %}
    {% include archive-single-cv.html %}
  {% endfor %}</ul>

Talks & Presentations
======
  <ul>{% for post in site.talks reversed %}
    {% include archive-single-talk-cv.html %}
  {% endfor %}</ul>
