# Home Energy Budget

[Open calculator](https://home-energy-budget.humaneadage4096.chatgpt.site)

**Scenario** · Unit price rises 10% (rounded up to four decimals). The comparison keeps all other inputs fixed. Save plan downloads the current inputs and labels as unencrypted JSON. Open saved plan validates the file and recalculates results. Pinned comparisons are temporary.

Estimate how much each appliance adds to your electricity bill and compare the cost of different daily routines.

Enter the wattage on each appliance, how long it runs each day, the number of billing days and your flat electricity rate. Pin the result, then change the hours to see what you could save. The basic estimate excludes fixed fees and taxes; the optional two-rate scenario includes your entered daily standing charge.

## Equivalent energy use

A 100 W device used for ten hours consumes the same energy as a 2,000 W device used for half an hour. At 0.25 per kWh both cost 7.50 over 30 days.

[Calculation](site/engine.js) · [Regression test](tests/engine.test.js) · [Portfolio](https://github.com/lordprincebtc100-hub/data-analysis-portfolio)

## What you can do

Calculate appliance and total energy use and the flat-rate charge. An optional manual two-rate scenario compares peak/off-peak usage with the same standing charge and actual total hours. Round the total after combining usage. Users can add, remove and edit rows, calculate, clear, load a worked example and print the result.

**Outside v1** — More than two tariff rates, live rates, taxes, solar credits and smart-meter integration. No account, cloud sync or third-party integration.

## Acceptance example

Open the app and select **Try example**. These are fictional inputs for checking the calculation. A 100 W light used ten hours and a 2,000 W appliance used half an hour each consume 1 kWh per day. Over 30 days the pair costs 15.00 at 0.25 per kWh.

The example passes when the headline reads **15.00**, all rows appear in the breakdown and editing any input hides the previous result. No adoption or impact figures have been assumed.

### Compare two options

Select **Pin for comparison** after calculating. Edit an amount or time, then calculate again. The pinned copy includes the original inputs and results. Print both together or remove the pinned copy. Clear and Try example replace both plans after confirmation. Reloading may discard the session. Check your print preview for clipped fields before sharing.

## Architecture and actual data model

```mermaid
flowchart LR
    User --> Form
    Form --> Validation
    Validation --> Engine
    Engine --> Report
    Report --> Print[Browser print dialog]
    Validation --> Errors[Correct invalid fields]
```

The HTTPS host serves static files only. The DOM holds one editable plan plus an optional read-only comparison with the fields below and 1–50 rows. Each row has an optional 45-character label and the numeric fields listed below. Position determines display order. These are the implemented local form fields. There are no database tables, persistent collections or external schemas.

| Plan field | Input |
|---|---|
| Price per kWh | 0 to 10000, up to 4 decimal places |
| Billing days | 1 to 366, up to 0 decimal places |

| Row field | Input |
|---|---|
| Watts | 1 to 100000, up to 0 decimal places |
| Hours per day | 0 to 24, up to 2 decimal places |

`site/engine.js` parses decimal text to scaled integers, validates ranges and calculates the report. `site/app.js` reads the form and renders text safely. A recalculation visits each row a bounded number of times. Runtime and report space grow linearly with the row count.

**Trust boundary** — No login or backend. Anyone with access to the tab can read the plan. No app storage, analytics or submission endpoints. The host may log page requests. Browser history restoration and print files are outside the app’s control. Use a private device, avoid identifiers and protect printouts.

## Failure handling

Zero tariffs and unused appliances are allowed. Hours above 24 are rejected. Cycling appliances require an average estimate. Missing fields, negatives, unsupported precision and out-of-range inputs block calculation. Use a decimal point without grouping separators. Row labels may repeat and each entry counts separately. Removing the last row leaves a blank row. Replacing an edited plan asks for confirmation.

No runtime API calls means no API quota or retry loop. If a static asset fails, restore connectivity and reload before entering data. For host HTTP 429 responses, respect Retry-After and avoid repeated refreshes. A failed print can be retried while the plan is open. Unsaved work can be lost on navigation.

## Phased build and verification

| Phase | Acceptance check |
|---|---|
| Setup | Serve site locally. The form opens on a phone and desktop without credentials. |
| Vertical slice | Run the worked example above, check every row and print preview. |
| Edge cases | Run npm test, clear a required field and check for an error. Cancel a reset and verify the entries remain. |
| Deployment | Publish only site over HTTPS. Repeat the example from the public URL, check the console and confirm the report prints. Roll back by redeploying the previous known good site folder. |

## Run and deploy

Use Node 22+ for tests and Python 3 for local hosting. There are no runtime dependencies.

```sh
npm test
python3 -m http.server 8080 --bind 127.0.0.1 --directory site
```

Open http://127.0.0.1:8080. For GitHub Pages select GitHub Actions under Settings → Pages, then run **Test and publish** manually from main. Pushes run tests only.

## Release and privacy

Flat-rate estimates exclude taxes and fixed charges. Compare with a bill before relying on the estimate. See the [deployment, data handling and recovery checklist](RELEASE.md).

## Two-rate tariff acceptance check

Use the fictional worked 2 kWh/day example (100 W × 10h and 2000 W × 0.5h,
30 days, base price 0.25/kWh). Compare a manually supplied 0.10/kWh off-peak rate,
standing charge 0.50/day and move the second appliance's entire 0.5 daily hours
to off-peak. All-peak estimate is 30.00 including standing charge; the two-rate
estimate is 25.50, a difference of 4.50. Combined total is rounded only after
summing exact scaled-integer quantities. An off-peak rate greater than peak
may cost more; off-peak hours cannot exceed total daily hours. Inputs are
fictional and not supplier estimates. The scenario is local-only and not saved
in plan JSON; print or pin it if needed. Confirm your actual rates and bill
details independently.
