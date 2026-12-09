---
# ---------------------------------------------------------------------------
# All site content lives in this file.
#
# Text fields accept inline Markdown: **bold**, *italic*, [links](https://…).
# `intro` and `contact.lead` accept full Markdown blocks (paragraphs, lists).
# After editing, the dev server hot-reloads and the next build picks it up.
# ---------------------------------------------------------------------------

meta:
  title: "Dhruv Kunzru — Software Engineer"
  description: "Dhruv Kunzru is a software engineer in India, building backend systems, distributed infrastructure, and developer tools. Experience, projects, and how to say hello."
  ogDescription: "Software engineer in India. Backend systems, distributed infrastructure"
  url: "https://dk10.dev"
  siteName: "Dhruv Kunzru"
  themeColor:
    light: "#e8e8e8"
    dark: "#1d1d1d"

brand: "dk10.dev"

nav:
  - label: experience
    href: "#experience"
  - label: projects
    href: "#projects"
  - label: activity
    href: "#activity"
  - label: contact
    href: "#contact"

headings:
  experience: Experience
  projects: Projects
  activity: Activity

hero:
  avatar: "/avatar.jpg"
  eyebrow: "software engineer"
  name:
    - Dhruv
    - Kunzru
  intro:
    - "Hi, I’m **Dhruv**. I’m a software engineer based in India."
    - "I build backend systems and the infrastructure around them."
  links:
    - label: email
      href: "mailto:kunzrudhruv@gmail.com"
    - label: linkedin
      href: "https://linkedin.com/in/dhruvkunzru"
    - label: github
      href: "https://github.com/dk10ws"
    - label: resume
      href: "https://resume.dk10.dev"
  info:
    - term: location
      detail: India
    - term: right now
      detail: Associate Software Engineer at Accenture
    - term: previously
      detail: AIMS, NRSC (ISRO), Trigyn
    - term: education
      detail: BTech Computer Science (Hons. AIML)
    - term: focus
      detail: Backend systems, distributed infrastructure, and developer tools and DevOps

marquee:
  - label: Python
    icon: code
  - label: Go
    icon: cpu
  - label: PostgreSQL
    icon: database
  - label: Docker
    icon: box
  - label: Kubernetes
    icon: layers
  - label: Linux
    icon: terminal
  - label: Bash
    icon: command
  - label: Git
    icon: branch
  - label: Flutter
    icon: hexagon

experience:
  - company: Accenture
    href: "https://www.accenture.com/"
    period: Aug 2026 – Present · Mumbai
    roles:
      - title: Associate Software Engineer
        period: Aug 2026 – Present
        bullets:
          - "Developed a Spring Boot scheduling service with JPA/Hibernate and MySQL, exposing REST APIs for customers, pets, employees, and bookings, validated by a 9-case test suite."
          - "Refactored a Java home-security application into a multi-module Maven project, improved coverage with JUnit 5 and Mockito, fixed bugs, and integrated SpotBugs and executable JAR packaging."
          - "Automated deployments, script execution, and HDFS data-dump uploads, reducing manual operational work for the team."
          - "Managed Kubernetes clusters running Cloudera services, and set up monitoring and automated alerts to improve uptime and incident response."
  - company: AIMS
    href: "https://aimsolutionspl.com/"
    period: Dec 2025 – Aug 2026 · Remote
    roles:
      - title: Backend Engineer Intern
        period: Dec 2025 – Aug 2026
        bullets:
          - "Developed REST APIs for a healthcare (EHR) platform in Go, supporting CRUD, versioning, history tracking, search, and conditional updates for patient and clinical data."
          - "Designed PostgreSQL schemas and indexes for versioned clinical records, optimizing high-volume reads and accurate retrieval of historical data."
          - "Implemented FHIR R4 and HL7 standards, including US Core, to support patient, provider, and clinical data exchange with external systems."
          - "Improved backend reliability with request validation, referential integrity checks, optimistic concurrency control, and consistent error handling."
  - company: NRSC, ISRO
    href: "https://www.nrsc.gov.in/"
    period: May 2025 – Jul 2025 · Hyderabad
    roles:
      - title: Student Intern
        period: May 2025 – Jul 2025
        bullets:
          - "Developed a Python algorithm to retrieve lunar surface temperature and emissivity from Chandrayaan-2 IIRS data."
          - "Optimized the retrieval algorithm, reducing computation time and improving efficiency by 55%."
          - "Contributed to research on lunar thermal properties, supporting analysis and applications in planetary science."
  - company: Trigyn Technologies
    href: "https://www.trigyn.com/"
    period: May 2024 – Aug 2024 · Remote
    roles:
      - title: Data Analyst Intern
        period: May 2024 – Aug 2024
        bullets:
          - "Analyzed large application datasets to identify performance bottlenecks and areas for improvement."
          - "Built a prototype analytics dashboard to surface key insights and support data-driven decision-making."
          - "Cleaned and transformed raw datasets into structured formats for further analysis."

projects:
  - name: Ironhide
    href: "https://ironhide.dk10.dev"
    description: "A self-hostable static hosting platform in Go with a Gin control plane and a streaming data plane that serves deployments directly from S3-compatible storage. Includes Google OAuth, single-use expiring claim links, storage quotas, secure uploads, deployment reconciliation, and MCP tools. [Source](https://github.com/DK10WS/Ironhide)."
    tags: [go, gin, postgresql, s3, docker, kubernetes]
    period: 2026 – Present
  - name: MUJ Switch
    href: "https://betterslcm.whyredfire.dev"
    description: "A mobile app used by 2,000+ students to access university academic services, with a FastAPI backend, authentication, role-based access control, a Flutter client, and automated CI/CD deployment. [Source](https://github.com/DK10WS/SLCM_APP)."
    tags: [flutter, fastapi, python, docker, github actions]
    period: 2025 – 2026
  - name: Azmuth
    href: "https://github.com/DK10WS/Azmuth"
    description: "A self-hostable image-sharing platform in Go with secure uploads, access control, file management, and shareable links. Runs as containerized microservices for authentication, object storage, database management, and reverse proxying."
    tags: [go, docker compose, postgresql, minio, nginx]
    period: "2026"
  - name: Movie Review
    href: "https://github.com/DK10WS/Movie_Review"
    description: "A movie review platform with a FastAPI backend and REST APIs for managing movies and user reviews. PostgreSQL provides persistent storage, Redis handles caching, and Docker Compose orchestrates the services."
    tags: [python, fastapi, postgresql, redis, docker]
    period: "2025"

activity:
  lead: "contributions on GitHub in the last year."
  github: "https://github.com/dk10ws"
  handle: "@dk10ws"
  weeks: 53

contact:
  heading: "Say hello"
  lead: "Have something in mind, My inbox is open."
  email: "kunzrudhruv@gmail.com"
  links:
    - label: linkedin
      href: "https://linkedin.com/in/dhruvkunzru"
    - label: github
      href: "https://github.com/dk10ws"
    - label: resume
      href: "https://resume.dk10.dev"

footer:
  note: "site designed by github.com/hridaya2004."
---
