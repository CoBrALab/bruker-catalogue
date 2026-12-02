# Bruker Sequence Catalogue

A public index of Bruker ParaVision MRI pulse sequences, companion toolboxes, protocols, frameworks, and test datasets, with citations, abstracts, and access procedures.

## Language

### Core Concepts

**Catalogue**:
The curated collection of indexed Bruker ParaVision MRI resources maintained by this project.
_Avoid_: list, database, repo

**Catalogue Entry**:
A single indexed resource in the **Catalogue**, assigned to an **Entry Category** and linked to its **Research Group**, publications, and access procedure.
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
The top-level classification of a **Catalogue Entry**: **Pulse Sequence**, **Reconstruction & Analysis Toolbox**, **Protocol**, **Framework & Template**, or **Test Dataset**.
_Avoid_: type, kind, bucket

**Pulse Sequence**:
A custom Bruker ParaVision MRI user method (open download or request-to-access) that runs on a scanner to acquire data.
_Avoid_: method (alone), script

**Reconstruction & Analysis Toolbox**:
Software that reconstructs, processes, fits, or analyzes data from one or more **Pulse Sequences**.
_Avoid_: companion, pipeline, utility

**Protocol**:
A ready-to-run ParaVision scan program or parameter set built on stock or custom **Pulse Sequences**.
_Avoid_: scan card, exam card, preset

**Framework & Template**:
A sequence-development scaffold or hardware-independent pulse-programming tool, such as a Pulseq interpreter or a ParaVision method template.
_Avoid_: infra, boilerplate

**Test Dataset**:
A phantom or reference MRI dataset used to validate readers, converters, or reconstruction software.
_Avoid_: fixture, sample data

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
