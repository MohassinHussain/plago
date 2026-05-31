# PlaGO Early Access - Google Sheets Setup

To securely receive data from the PlaGO landing page into your Google Sheet, you need to use Google Apps Script. 
This acts as a bridge between the HTML website and your Google Sheet.

### Step-by-Step Instructions

1. Open your Google Sheet: [https://docs.google.com/spreadsheets/d/1xWDh2ZKhIGGz_W_vTiAKRzo3ybe3Z_JsdpZEH-Sem3E/edit?usp=sharing](https://docs.google.com/spreadsheets/d/1xWDh2ZKhIGGz_W_vTiAKRzo3ybe3Z_JsdpZEH-Sem3E/edit?usp=sharing)
2. In the top menu, click on **Extensions > Apps Script**.
3. A new tab will open. Delete any code in the editor and paste the following code:

```javascript
const sheetName = 'Sheet1'; // Make sure this matches your sheet tab name!
const scriptProp = PropertiesService.getScriptProperties();

function initialSetup () {
  const activeSpreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  scriptProp.setProperty('key', activeSpreadsheet.getId());
}

function doPost (e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    const doc = SpreadsheetApp.openById(scriptProp.getProperty('key'));
    const sheet = doc.getSheetByName(sheetName);

    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const nextRow = sheet.getLastRow() + 1;

    const newRow = headers.map(function(header) {
      if (header === 'Date Clicked') return new Date().toLocaleString();
      return e.parameter[header] || '';
    });

    sheet.getRange(nextRow, 1, 1, newRow.length).setValues([newRow]);

    return ContentService
      .createTextOutput(JSON.stringify({ 'result': 'success', 'row': nextRow }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  catch (e) {
    return ContentService
      .createTextOutput(JSON.stringify({ 'result': 'error', 'error': e }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  finally {
    lock.releaseLock();
  }
}
```

4. After pasting, run the `initialSetup` function once:
   - Select `initialSetup` from the dropdown menu at the top.
   - Click the "Run" button (the play icon).
   - Review and accept the permissions it asks for.

5. **Deploy the Script as a Web App**:
   - Click the **Deploy** button in the top right corner.
   - Select **New deployment**.
   - Click the gear icon next to "Select type" and choose **Web app**.
   - Under "Description", you can write something like "PlaGO Landing Page".
   - Under "Execute as", select **Me**.
   - Under "Who has access", select **Anyone**.
   - Click **Deploy**.

6. Copy the **Web App URL** that is generated.

7. Open your `index.html` file and locate the JavaScript constant `GOOGLE_SCRIPT_URL` at the bottom of the file. Paste your Web App URL there!

> **Note**: Your Google Sheet must have the exact column headers `Date Clicked`, `Email`, and `Device ID` in the first row.
