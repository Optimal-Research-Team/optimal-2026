# The member email

| | |
| --- | --- |
| Subject | **Your year with Optimal** |
| Second choice | We made you something |
| Preview line | Everything your clinic built this year, and what opens in January. Tap the drop to begin. |
| HTML | `member-email.html`: paste into the mailing tool's code editor |
| Plain text | `member-email.txt` |

Before sending: swap `{{unsubscribe_url}}` (once in each file) for the mailing tool's own unsubscribe tag, and send yourself a test.

The pictures load from the published site (`public/email/`), so keep the site up. The drop is a looping GIF; mail apps that do not play GIFs show its first frame. Rebuild it with `python3 tools/email_hero.py <drop-t.mp4>`.
