# OCR → CSV App

Upload an image containing a table → AI extracts the data → download as CSV.

## Stack
- **Frontend**: React 18
- **OCR**: Claude Vision API (claude-sonnet)
- **CSV**: Built-in JS (no libraries needed)

## Setup in CodeSandbox

1. Go to [codesandbox.io](https://codesandbox.io) → Create Sandbox → **React**
2. Delete all default files
3. Upload/paste the files from this project matching the folder structure
4. Open the terminal and run `npm install`
5. The sandbox will auto-start — open the preview

## Setup locally

```bash
npm install
npm start
```

## Usage

1. Paste your Anthropic API key (get one at console.anthropic.com)
2. Upload an image with a table (screenshot, scan, photo)
3. Click **Extract table**
4. Preview the data, then click **Download CSV**

## File structure

```
src/
  App.js              ← main logic (OCR call, CSV export)
  App.css             ← all styles
  index.js            ← entry point
  index.css           ← global reset
  components/
    Uploader.js       ← drag-and-drop image upload
    TablePreview.js   ← renders extracted table
    StatusBar.js      ← loading / success / error states
```

## How it works

1. Image is read as base64 in the browser (no server needed)
2. Sent to `api.anthropic.com/v1/messages` with a prompt to return pipe-separated rows
3. Response is parsed into `{ headers, rows }`
4. Rendered as a preview table
5. Converted to CSV and downloaded on demand

## Next steps (when you're ready)

- Add a Python/FastAPI backend for heavier processing
- Store extracted data in a database
- Support batch upload (multiple images → one CSV)
- Add column mapping / editing before download
