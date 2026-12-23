---
name: add-contact
description: Add a person or a company to a StackConnect CRM without making a duplicate - look for an existing record first, update it if there is one, otherwise add it and link the person to their company. Use when the user gives a business card, an e-mail signature or contact details to save, says to add a contact, person, company, client or lead, or asks to correct or archive one.
---

# Add a contact

Uses the tools of the `stackconnect` MCP server. Your client may show them with a prefix
(for example `mcp__plugin_stackconnect_stackconnect__save_person`); the names below are the tool names on the server.
Answer the user in the language they write in.

With several workspaces (`whoami` lists them) pass `workspace` to every call; ask which one if it is not clear.

## Look first

Search by what is hardest to share, then by name:

1. A person: `search(query)` with the e-mail address, then with the surname. A company: with the domain, then with the
   name without its legal form (Acme, not Acme sp. z o.o.).
2. Archived records: `list_contacts(type: "person", contains: "...", archived: true)`, or `type: "company"`.
3. A likely match: `get_contact(contact, type)` and compare e-mail, phone, domain and company.

Then:

- **The same one**: update it, do not add another. An archived one comes back with `archived: false`; ask first.
- **Not sure**: show both side by side and ask.
- **None**: add it.

## Add

- The company comes first, so the person can be linked to it: `save_company(name, domain, address, industry, size, tags)`.
- `save_person(name, emails, phones, title, companies, tags)`, where `companies` is a list of
  `{company: "Acme", role: "CTO"}`.
- The user becomes the owner; `owner` names another member.
- Save only what the user gave or the source shows. Do not look up or guess an e-mail, a phone number or a job title.
- Use tags the workspace has already (`list_contacts` shows them); a new spelling makes a second tag.
- Custom fields (a VAT number, a segment): pass them by name in `fields`, but only if the tool lists that argument. A
  server without it may drop the values and not say so: then tell the user which values are not saved.
- The answer may carry `possibleDuplicates`. Show them to the user. Two records of the same contact are merged in the
  StackConnect app, which moves the deals and history too; no tool here merges. No such list in the answer does not
  prove there is no duplicate.

## Change

- `save_person(person, title)` or `save_company(company, address)`: only the fields given change. Name the record by its
  id when two share a name.
- `emails`, `phones`, `companies` and `tags` replace the whole list: read the record with `get_contact(contact)` and send
  the old values together with the new.
- `archived: true` archives; only when the user asks. Nothing here deletes for good.

## Report

Say whether the record was added or updated, its name and company, and what was left out. If the user mentioned an
opportunity or a next step, offer to add the deal or the follow-up (see the work-the-pipeline skill).
