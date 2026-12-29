<h1 align="center">Folio：知页</h1>

<p align="center"><a href="README.md">简体中文</a> &nbsp; / &nbsp; <strong>English</strong></p>

<p align="center"><strong>Give your highlights meaning. Turn your reading into structured notes.</strong></p>

<p align="center">
  <a href="https://github.com/panhh0804/folio-zotero/releases"><img src="https://img.shields.io/badge/version-1.0.17-4263eb" alt="Version 1.0.17"></a>
  <img src="https://img.shields.io/badge/Zotero-10.0.7%E2%80%9311.x-CC2936" alt="Zotero 10.0.7–11.x">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache%202.0-blue" alt="Apache 2.0"></a>
  <a href="https://zoteroplugins.org/p/folio-zotero"><img src="https://zoteroplugins.org/badge/folio-zotero.svg" alt="Zotero Plugins grade"></a>
  <a href="https://zoteroplugins.org/p/folio-zotero"><img src="https://zoteroplugins.org/badge/folio-zotero/downloads.svg" alt="GitHub release asset downloads"></a>
  <a href="https://zotero-chinese.com/plugins/"><img src="https://img.shields.io/badge/Zotero%20中文社区-已收录-4263eb" alt="Listed in the Zotero Chinese Community plugin store"></a>
</p>

<p align="center">
  <a href="#see-it-in-action">See it in action</a> &nbsp; / &nbsp;
  <a href="#installation">Installation</a> &nbsp; / &nbsp;
  <a href="#quick-start">Quick start</a> &nbsp; / &nbsp;
  <a href="#model-configuration">Model configuration</a> &nbsp; / &nbsp;
  <a href="#faq">FAQ</a>
</p>

Folio is a semantic annotation plugin for Zotero. Label key passages as motivations, problems, insights, solutions, results, or limitations directly in the PDF reader. Persistent margin labels help you follow the paper's argument, while Markdown export brings together the original text, your comments, and optional translations.

Annotate passages yourself, or let AI suggest important sentences for you to review. Selection, classification, comments, and translation all stay in the reader.

If Folio helps with your reading, give the [GitHub repository](https://github.com/panhh0804/folio-zotero) a **Star** to support the project and make it easier to find again~☺️🙌

![Folio semantic highlights, persistent margin labels, and floating panel in the Zotero reader](docs/media/overview.png)

## Why Folio?

| What you need while reading | How Folio helps |
| --- | --- |
| Remember why a highlighted sentence matters | Six semantic categories distinguish background, problems, methods, and conclusions |
| Keep the paper's structure visible as you read | Margin labels remain visible and scale with the PDF page |
| Use AI without giving up your own judgment | Review drafts, change categories, accept or reject suggestions, and save selected results |
| Use your own reading framework | Customize category identifiers, names, colors, and definitions across manual and AI modes |
| Record your interpretation alongside the evidence | Add automatically saved comments to annotation cards |
| Translate passages when you need to | Share the selection popup with Translate for Zotero, or translate individual cards on demand |
| Revisit a passage | Group notes by category or page and click a page link to open the original PDF annotation in Zotero |

## See it in action

### Select a passage and identify its role

Select text in Zotero and click a category in the popup. Folio saves a semantic highlight and displays its label in the page margin. Manual annotation requires neither a model nor an API key.

![Selecting text and assigning a semantic category with Folio](docs/media/manual-annotation.gif)

Six categories are provided by default. You can customize their names, colors, and definitions to match your reading workflow.

| Label | Category | What to look for |
| --- | --- | --- |
| 🟡 **MOTV** | Motivation | Why the problem matters and what motivates the research |
| 🟠 **PROB** | Problem | Gaps in existing approaches and unresolved challenges |
| 🔴 **INSG** | Insight | Important observations, patterns, or explanations |
| 🔵 **SOLN** | Solution | The proposed method, mechanism, or system |
| 🟢 **RSLT** | Results | Experimental findings and the evidence supporting them |
| 🟣 **LIMT** | Limitation | Limitations, assumptions, and boundaries of applicability |

<details>
<summary>A closer look at margin labels</summary>

Margin labels follow the positions of the original passages and scale with the page. Ordinary colored highlights and semantic categories are separate by default: a highlight becomes a Folio annotation when you explicitly assign a category.

<p align="center"><img src="docs/media/margin-labels.png" width="760" alt="Semantic highlights and persistent margin labels in a two-column paper"></p>

</details>

### Customize annotations for the way you read

Click Customize annotations (`自定义标注`) in the category bar of either Manual annotation (`人工标注`) or AI automatic (`AI 自动`) mode. Edit categories through a visual form without writing JSON. Both modes share the same configuration across PDFs, and settings are retained after restart.

- **Add categories:** go beyond the six defaults with your own reading labels.
- **Choose names and colors:** use the color picker or enter a HEX value. Colors are not limited to Zotero’s default palette.
- **Guide AI classification:** describe what belongs in each category; subsequent AI analyses use your saved definitions.
- **Delete categories:** remove any category while keeping at least one. Click Save (`保存`) to apply your edits, or Back (`返回`) to discard unsaved changes.

<p align="center"><img src="docs/media/category-settings.png" width="300" alt="Folio visual category editor with display names, note headings, colors, definitions, and category deletion"></p>

<details>
<summary>Adding a category, choosing colors, and understanding the fields</summary>

Click Add annotation (`新增标注`) at the bottom, fill in the new category, and save. Its identifier will appear in the selection popup, category bar, and margin labels.

| Field | Purpose |
| --- | --- |
| Identifier (`标记`) | The abbreviation on category buttons and margin labels; choose one for a new category. Saved identifiers stay fixed to preserve existing annotation links. |
| Display name (`标注名称`) | The category name shown in the panel |
| Note heading (`笔记标题`) | The category heading used in Markdown exports |
| Color (`颜色`) | Choose with the picker or enter a `#RRGGBB` value; each category uses a different color |
| Definition (`分类含义`) | Describe which passages belong in this category; also used for AI classification |

Click the color swatch to open the system color picker, or enter a HEX value directly.

<p align="center">
  <img src="docs/media/custom-annotation.png" width="260" alt="Adding a custom category with an identifier, display name, note heading, HEX color, and definition">
  &nbsp;&nbsp;
  <img src="docs/media/color-picker.png" width="300" alt="Choosing a custom highlight color with the macOS system color picker in Folio">
</p>

New highlights use an updated category color. Existing native highlights keep their original color, while margin labels use the current category color.

Delete category (`删除分类`) hides the category’s buttons, margin labels, and drafts while preserving existing native highlights, comments, and association records. Adding the same identifier again restores the association. This differs from Remove annotation (`移除标注`) on an annotation card.

The advanced editor under Settings → Category configuration (`设置 → 分类配置`) remains available for importing, exporting, and restoring default categories.

</details>

### Let AI suggest passages, then make the final decision

Choose AI mode (`AI 自动`), select an annotation density, and click Analyze paper (`分析论文`). Core (`核心`) retains the central problem, main contribution, and decisive findings. Balanced (`均衡`) covers the main argument, key methods, and representative evidence. Comprehensive (`完整`) also retains important details, ablations, generalization findings, and applicability boundaries. Folio selects important sentences, classifies them, and creates drafts. Edit, accept, or reject individual suggestions, or save the drafts you have selected.

**Completing an AI analysis does not save its suggestions as final annotations. Review and save the drafts to create native Zotero annotations.**

![AI paper analysis, semantic draft review, and annotation saving](docs/media/ai-review.gif)

### Bring your highlights, comments, and translations into your notes

Write a comment in an annotation card. Clicking outside the field ends editing and saves your changes. Click Translate (`翻译`) when you need a translation; the original text and your comments remain separate. Card translation requires an installed and configured copy of [Translate for Zotero](https://github.com/windingwind/zotero-pdf-translate).

Click **Export notes** to save a Markdown file named `Reading notes-<paper title>.md` in English.

- **By category** uses your custom note headings. **By page** follows PDF reading order and retains each passage’s category.
- Click a page number to open the annotation in Zotero. This works in Markdown apps that support `zotero://` links.
- Comments appear below each passage. Select **Only annotations with comments** to omit passages without comments.
- Enable Export translations (`导出译文`) to include all generated translations, or choose translations from specific cards.

![Click a page link in a Markdown note to open the highlighted passage in Zotero](docs/media/export-notes.gif)

Export includes translations that have already been generated. It does not make additional translation requests.

## Installation

Folio is listed in the [Zotero Chinese Community plugin store](https://zotero-chinese.com/plugins/) (search for **Folio** or **知页**). Its [Zotero Plugins page](https://zoteroplugins.org/p/folio-zotero) also provides a grade report and download links. The Chinese community listing uses catalog data maintained by [zotero-addons-scraper](https://github.com/syt2/zotero-addons-scraper).

Folio **1.0.17** supports **Zotero 10.0.7 through 11.x**. Tested on macOS with Zotero 11.0. Earlier releases were tested on Zotero 10. Windows and Linux have not been verified.

1. Download a published `.xpi` from [Releases](https://github.com/panhh0804/folio-zotero/releases). If no release package is available yet, build from source using the instructions below.
2. In Zotero, open **Tools → Plugins**.
3. Click the gear icon, choose **Install Plugin From File**, and select the `.xpi`.
4. Quit and reopen Zotero, open a PDF, and click **Folio** in the reader toolbar.

**Zotero’s native automatic updates are supported starting with 1.0.15.** If you use 1.0.14 or earlier, download and manually install a newer version from Releases once. After that, open Tools → Plugins, click the gear icon, and choose Check for Updates. Automatic installation follows Zotero’s add-on update settings and requires access to GitHub.

<details>
<summary>Build the installation package from source</summary>

Requires Node.js 20+ and Python 3. There are no npm dependencies to install.

```sh
git clone https://github.com/panhh0804/folio-zotero.git
cd folio-zotero
npm run verify
```

The installation package is written to `dist/Folio-1.0.17.xpi`. Run `npm run package:source` if you also need a source ZIP.

</details>

## Quick start

The interface supports English and Simplified Chinese. Open Settings → Interface language (`设置 → 界面语言`) and select English or 简体中文. Default category names, menus, and status messages follow the interface language. Custom categories, source passages, comments, and existing translations keep their original text. New AI analyses request classification reasons in the language selected when the analysis begins. Screenshots below may show the Chinese interface; both interfaces provide the same features.

**Manual reading: select → categorize → comment → export.**

1. Open a PDF, click Folio, and choose Manual annotation (`人工标注`).
2. Select a sentence and click a category in the selection popup. You can also classify the current selection from the Selected text (`选中文本`) area of the Folio panel.
3. Add comments in the annotation cards and click Translate (`翻译`) if needed.
4. Choose a grouping, set the comment and translation options, then click **Export notes**.

**AI assistance: configure → analyze → review → save.**

1. Enter your model service and API key in Settings (`设置`), then test the connection.
2. Switch to AI mode (`AI 自动`), choose an annotation density, and click Analyze paper (`分析论文`).
3. Check the passages and their assigned categories. Edit or reject suggestions as needed.
4. Accept individual drafts or click Save selected drafts (`保存选中草稿`) to save them as native annotations.

Drag or resize the floating panel to fit your workspace, or use the minus button in its title bar to collapse it into a small window. Turning pages or collapsing the panel does not remove existing margin labels.

## Model configuration

Folio does not provide an API key. To use AI analysis, supply your own service address, model ID, and key. The following example uses the SiliconFlow service shown in the demonstration:

| Setting | Example |
| --- | --- |
| Model service | SiliconFlow (`硅基流动`) |
| Service address | `https://api.siliconflow.cn/v1` |
| Model ID | `deepseek-ai/DeepSeek-V4-Pro` |
| API key | Your personal SiliconFlow key |
| Remote processing permission | Enable Allow sending the current paper's text to a remote service (`允许向远程服务发送当前论文文本`) |

Click Save model settings (`保存模型设置`) or Test connection (`测试连接`). The connection test sends a short test prompt without paper content, but may still incur a small API charge.

<details>
<summary>Model configuration screenshot</summary>

<p align="center"><img src="docs/media/model-settings.png" width="760" alt="SiliconFlow configuration with an empty API key field"></p>

</details>

You can also choose OpenAI-compatible API (`OpenAI 兼容接口`) and enter a Chat Completions-compatible API base URL, model ID, and key. Remote endpoints require HTTPS. Availability, quotas, and pricing depend on the provider.

Keys are encrypted using Zotero's operating-system key storage and stored separately for each service address. They are shared across PDFs on the same computer and loaded after Zotero restarts. Keys are not written to ordinary configuration files or exported notes. Once a key has been saved, leaving the field empty keeps it unchanged; you can also clear the saved key in Settings.

## FAQ

<details>
<summary>Do ordinary highlights automatically become semantic annotations?</summary>

No, not by default. Color binding (`颜色绑定`) is off by default. Highlights made with Zotero's standard color tools remain ordinary highlights. Explicitly choosing a Folio category saves its semantic classification and displays a margin label.

When color binding is enabled, highlights whose colors match a category are displayed with that category. Turning it off removes the color-based mapping without changing the underlying highlights or comments.

</details>

<details>
<summary>What happens when I remove annotations? Can I restore them?</summary>

Remove annotation (`移除标注`) on a card and Bulk remove (`批量移除`) in the list remove Folio annotations together with their native highlights. Bulk removal can target AI annotations, manual annotations, or all Folio annotations in the current PDF. Ordinary highlights that have not been assigned to Folio are left alone, even if their colors match.

Click Restore (`恢复`) beside the removal message, or choose Restore last removal (`恢复上次移除`) in the menu. Folio keeps the most recent removal record for each PDF, including original text, coordinates, colors, comments, tags, and drafts. The record remains available after a restart.

If you explicitly assign a Folio category to an existing ordinary highlight, it becomes a Folio annotation and is included in these removal operations.

</details>

<details>
<summary>Will updating the plugin erase my annotations?</summary>

From version 1.0.0 onward, Folio retains its plugin ID and record formats. Updating the plugin while using the same Zotero library and profile preserves native highlights, categories, comments, and local drafts. You do not need to annotate the paper again.

</details>

<details>
<summary>Where are paper content and API keys stored?</summary>

Final annotations are stored in your Zotero library and can sync with Zotero's native annotations. Drafts and the latest removal record are stored in local preferences. Folio does not modify the original PDF or create a separate cloud document library.

AI analysis sends relevant paper text to your configured remote service only after you enable that permission. Translate for Zotero uses its configured translation service. API keys are encrypted using Zotero's operating-system key storage. Card translations remain in the current reading session only.

</details>

<details>
<summary>What are the current limitations?</summary>

- Scanned PDFs require OCR first.
- Complex equations, cross-page passages, and some two-column layouts may affect extraction or positioning. AI categories need human review.
- Margin labels currently share the left side of the page. Closely spaced labels are stacked to avoid overlap.
- Export currently supports Markdown. Writing margin labels into the PDF and analyzing an entire library in one batch are not supported.

</details>

## Feedback

Questions and suggestions are welcome through [Issues](https://github.com/panhh0804/folio-zotero/issues). Include your Zotero version, Folio version, operating system, reproduction steps, and any useful screenshots. Do not include API keys or private library files.

## Special thanks

**Special thanks to [Keylight](https://keylight.pacificstudio.ai) for inspiring Folio.**

Thanks to [Zotero](https://www.zotero.org/) for its reader and native annotation capabilities, and to [Translate for Zotero](https://github.com/windingwind/zotero-pdf-translate) for its translation API.

## License

Folio is licensed under the **[Apache License 2.0](LICENSE)**. See [NOTICE](NOTICE) for copyright and third-party display notices.

Copyright © 2026 **Haohao Pan**.
