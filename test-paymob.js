const axios = require('axios');

const apiKey = 'ZXlKaGJHY2lPaUpJVXpVeE1pSXNJblI1Y0NJNklrcFhWQ0o5LmV5SmpiR0Z6Y3lJNklrMWxjbU5vWVc1MElpd2ljSEp2Wm1sc1pWOXdheUk2TVRBM05Ea3hOeXdpYm1GdFpTSTZJbWx1YVhScFlXd2lmUS4zREJ5WEVNbFJBakw1elZrX0s5dTN6MTRmMFFOb2dPSFlYYlUxX3NmdWNrR3JTMGZ4LUNBZVdGVks4U3dzVnllRnVXZnRsREhQVlhfM2M5Q1p4a3Etdw==';

async function testAuth() {
    console.log('Testing Paymob Authentication...');
    console.log('API Key Length:', apiKey.length);
    try {
        const response = await axios.post('https://accept.paymob.com/api/auth/tokens', {
            api_key: apiKey
        });
        console.log('SUCCESS! Token received.');
        console.log('Token starts with:', response.data.token.substring(0, 20));
    } catch (error) {
        console.error('FAILED.');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error('Error:', error.message);
        }
    }
}

testAuth();