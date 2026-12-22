# TenaLink — regional health supply and reporting concept

**Status:** design concept. No functioning production service or verified facility dataset is included. The original TenaLink ChatGPT Site was registered but has no saved deployed version.

## Purpose
A proposed Tigrinya-first coordination interface for health facilities, regional programme staff and NGO partners in Tigray, with English and Amharic language options. It would help staff identify missing reports and equipment needs, particularly in maternal health and disease prevention.

## Example workflow (fictional)
- Select a district, programme and reporting month.
- Compare the roster of expected facilities with submitted reports.
- Separate reported zero values from missing records. A SQL left join preserves missing facilities.
- Display approved, aggregate information to NGO partners; restrict facility or staff details by role.

For example, eight submissions from ten expected facilities means an 80% reporting rate. One reporting zero visits still counts as a submission.

## Next steps
Validate the actual programmes, terminology, permissions, accessibility, device and connectivity constraints with regional stakeholders. Use only synthetic data until formal privacy and access requirements are agreed. Do not represent this concept as an adopted government system.
