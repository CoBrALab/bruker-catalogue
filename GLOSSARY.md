# Bruker ParaVision MRI Catalogue

A public index of Bruker ParaVision MRI pulse sequences, protocols, software and tools, frameworks and templates, reference datasets, and hardware and CAD designs, with citations, abstracts, and access procedures.

## Language

### Core Concepts

**Catalogue**:
The curated collection of indexed Bruker ParaVision MRI resources maintained by this project.
_Avoid_: list, database, repo

**Catalogue Entry**:
A single indexed resource in the **Catalogue**, assigned to one or more **Entry Categories** and linked to its **Research Group**, publications, and access procedure.
_Avoid_: sequence (when referring to non-sequence items), row, item

**Distribution**:
An upstream repository, download archive, webpage, or forum post through which users obtain a **Catalogue Entry**. One **Catalogue Entry** may span multiple **Distributions**, and multiple **Catalogue Entries** may share one **Distribution**.
_Avoid_: repo, host, link

**Local Mirror**:
A private, unpublished local copy of sequence binaries, source repositories, and protocol files used only as reference material to write descriptions, verify metadata, and discover new **Catalogue Entries**.
_Avoid_: mirror, binaries, dump

**Research Group**:
A laboratory, principal investigator, or organization that develops or distributes one or more **Catalogue Entries**.
_Avoid_: source, lab, owner

### Entry Categories

**Entry Category**:
A top-level classification assigned to a **Catalogue Entry** (one or more per entry): **Pulse Sequence**, **Protocol**, **Software & Tools**, **Framework & Template**, **Reference Dataset**, or **Hardware & CAD**.
_Avoid_: type, kind, bucket

**Pulse Sequence**:
A custom Bruker ParaVision MRI user method (open download or request-to-access) that runs on a scanner to acquire data.
_Avoid_: method (alone), script

**Protocol**:
A ParaVision scan program, parameter file, or reproducible parameter specification built on stock or custom **Pulse Sequences**.
_Avoid_: scan card, exam card, preset

**Software & Tools**:
Software, scripts, or utilities that reconstruct, process, fit, analyze, convert, read, view, check quality of, or support data from custom **Pulse Sequences** or stock Bruker ParaVision acquisitions.
_Avoid_: companion, pipeline, toolbox

**Framework & Template**:
A sequence-development scaffold, pulse-sequence simulator or verifier, or hardware-independent pulse-programming tool, such as a Pulseq interpreter or a ParaVision method template.
_Avoid_: infra, boilerplate

**Reference Dataset**:
A phantom, official standard, or benchmark Bruker ParaVision MRI dataset used to validate software, test readers or converters, or benchmark reconstruction methods.
_Avoid_: fixture, sample data, cohort data

**Hardware & CAD**:
A physical design, 3D-printable CAD model, RF coil design, animal holder or cradle, phantom design, or custom trigger and rig specification built for Bruker MRI systems.
_Avoid_: STL, mechanical drawing, rig (alone)

### Access & Consent

**Contact**:
An individual researcher or shared institutional mailbox linked to one or more **Research Groups** or **Catalogue Entries** whose email publication is governed by **Contact Consent**.
_Avoid_: contact person, email owner, PI email

**Contact Consent**:
The explicit publication permission state (`pending`, `approved`, or `declined`) governing whether a **Contact**'s email address may appear in the public **Catalogue**.
_Avoid_: opt-in flag, privacy status, email permission

**Takedown Exclusion**:
A permanent local suppression record for a **Catalogue Entry** removed at its author's request, preventing future discovery sweeps from re-indexing it.
_Avoid_: blocklist, blacklist, ignore entry
