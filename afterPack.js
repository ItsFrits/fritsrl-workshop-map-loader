const JavaScriptObfuscator = require('javascript-obfuscator')
const fs = require('fs')
const path = require('path')
const asar = require('@electron/asar')

exports.default = async function(context) {
  // macOS heeft een andere mapstructuur
  let asarPath
  if (context.packager.platform.name === 'mac') {
    const appName = context.packager.appInfo.productFilename
    asarPath = path.join(context.appOutDir, `${appName}.app`, 'Contents', 'Resources', 'app.asar')
  } else {
    asarPath = path.join(context.appOutDir, 'resources', 'app.asar')
  }

  if (!fs.existsSync(asarPath)) {
    console.log('app.asar not found, skipping obfuscation')
    return
  }

  const extractPath = path.join(context.appOutDir, 'app-temp')

  console.log('Extracting asar...')
  asar.extractAll(asarPath, extractPath)

  const jsDir = path.join(extractPath, 'assets', 'js')

  if (fs.existsSync(jsDir)) {
    const files = fs.readdirSync(jsDir).filter(f => f.endsWith('.js'))

    for (const file of files) {
      const filePath = path.join(jsDir, file)
      const code = fs.readFileSync(filePath, 'utf-8')

      const obfuscated = JavaScriptObfuscator.obfuscate(code, {
        compact: true,
        stringArray: true,
        stringArrayEncoding: ['base64'],
        stringArrayThreshold: 0.75,
        rotateStringArray: true,
        selfDefending: false
      })

      fs.writeFileSync(filePath, obfuscated.getObfuscatedCode())
      console.log(`Obfuscated: ${file}`)
    }
  }

  console.log('Repacking asar...')
  await asar.createPackage(extractPath, asarPath)

  fs.rmSync(extractPath, { recursive: true, force: true })
  console.log('Done!')
}
