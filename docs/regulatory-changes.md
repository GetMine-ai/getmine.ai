# Website regulatory change record

The published wording comes from `src/data/regulatory.ts`. This record tracks amendment decisions for the regulatory pack. It does not supply page text.

## 16 December 2026

| Document | Change | Public date decision |
| --- | --- | --- |
| Privacy | The WhatsApp policy link moved to the regional selector on 14 December (a7d795f). Health Emails scanning and Google Limited Use wording were removed on 16 December (35775fe). Membership email wording remains. | Retain 13 December 2026 until the full pack review. |
| Trust & Security | The instruction for disconnecting email was removed on 16 December (35775fe). | Retain 13 December 2026 until the full pack review. |
| Open Beta Terms | No change to the published terms. | Retain 13 December 2026. |

Sabine approved preserving the live wording. The Terms introduction, Trust privacy precedence sentence and visit-counting controls now come from the same module as the rest of the documents. The approved public baseline is website commit 35775fe. Original publication dates and version numbers are separate from amendment dates.

At the next pack review, reconcile these amendments, document versions and review dates. Check how older installed versions handle mailbox access before relying on the website as a description of all installed versions.

## Release check

The website tests compare the three rendered articles with the approved wording, links and dates. An unexpected change fails the build. If the change is intentional, review the rendered difference, decide the document date, record the decision here and update only the approved document's digest in the test. Never refresh the digest merely to clear a failure.
