const http = require('http');

const urls = [
  'http://127.0.0.1:8080/index.html',
  'http://127.0.0.1:8080/index.css',
  'http://127.0.0.1:8080/index.js'
];

function checkUrl(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      const { statusCode } = res;
      let rawData = '';
      res.on('data', (chunk) => { rawData += chunk; });
      res.on('end', () => {
        if (statusCode === 200) {
          console.log(`✅ SUCCESS: ${url} returned 200 OK (Size: ${rawData.length} bytes)`);
          resolve({ url, success: true, content: rawData });
        } else {
          console.error(`❌ FAILED: ${url} returned status ${statusCode}`);
          resolve({ url, success: false });
        }
      });
    }).on('error', (e) => {
      console.error(`❌ ERROR: Failed to connect to ${url} - ${e.message}`);
      resolve({ url, success: false });
    });
  });
}

async function runTests() {
  console.log('Starting validation tests...');
  let allPassed = true;
  
  for (const url of urls) {
    const result = await checkUrl(url);
    if (!result.success) {
      allPassed = false;
    } else if (url.endsWith('index.html')) {
      // Basic checks for html contents
      if (result.content.includes('Rahul &amp; Harinya') || result.content.includes('Rahul & Harinya')) {
        console.log('✅ Validation: HTML contains couple names "Rahul & Harinya"');
      } else {
        console.warn('⚠️ Warning: HTML does not seem to contain couple names');
        allPassed = false;
      }

      if (result.content.includes('index.css') && result.content.includes('index.js')) {
        console.log('✅ Validation: HTML references index.css and index.js');
      } else {
        console.warn('⚠️ Warning: HTML missing stylesheet or script references');
        allPassed = false;
      }
    }
  }

  if (allPassed) {
    console.log('\n🎉 ALL TESTS PASSED SUCCESSFULLY! Local server and resources are fully functional.');
    process.exit(0);
  } else {
    console.error('\n❌ SOME TESTS FAILED. Please check the logs.');
    process.exit(1);
  }
}

// Wait a bit for server to fully initialize
setTimeout(runTests, 1500);
