# Orbit

A calorie, macro and micronutrient tracker: https://jscarp9.github.io/orbit/

* 8,721 foods from USDA Standard Reference and Foundation Foods, with up to 46 nutrients each
* Works offline and installs to the Home Screen
* The log stays on the device, with an optional encrypted online backup. Nothing you log is in this repo.

Name brands come from [USDA FoodData Central](https://fdc.nal.usda.gov) (public domain), then [Open Food Facts](https://world.openfoodfacts.org) (ODbL). No API key is stored in this repo. Barcode reading uses [zxing-wasm](https://github.com/Sec-ant/zxing-wasm) (MIT). Recipe screenshots are read on the device with [Tesseract.js](https://github.com/naptha/tesseract.js) (Apache 2.0). Oxalate estimates come from the Oxalosis and Hyperoxaluria Foundation (2024) and Wake Forest lists.

To release: change `V` in `sw.js` and `VER` in `app.js`, then push to `main`.
