const fetch = globalThis.fetch || require('node-fetch');

(async () => {
  try {
    const email = 'ftue_prod_test@local.test';
    const password = 'TestPass!1234';
    const displayName = 'FTUE Prod Test';

    console.log('Signing up user in Firebase Auth emulator...');
    let signupRes = await fetch('http://localhost:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake-key', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true })
    });

    let signupJson = await signupRes.json();
    if (!signupRes.ok) {
      // If EMAIL_EXISTS, try signInWithPassword
      if (signupJson && signupJson.error && signupJson.error.message === 'EMAIL_EXISTS') {
        console.log('Email already exists in emulator; signing in instead...');
        const signInRes = await fetch('http://localhost:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-key', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, returnSecureToken: true })
        });
        const signInJson = await signInRes.json();
        if (!signInRes.ok) {
          console.error('Sign in failed', signInJson);
          process.exit(1);
        }
        signupJson = signInJson;
      } else {
        console.error('Signup failed', signupJson);
        process.exit(1);
      }
    }

    const idToken = signupJson.idToken;
    console.log('Got idToken from emulator:', !!idToken);

    // First call GET /users/me so backend creates the User record when it sees the token
    console.log('Calling backend GET /api/v1/users/me to create user row...');
    const getRes = await fetch('http://localhost:3001/api/v1/users/me', {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${idToken}` }
    });
    const getJson = await getRes.json();
    console.log('GET /users/me status', getRes.status, getJson);

    // Call backend /users/me with Authorization header to update display name
    console.log('Calling backend PUT /api/v1/users/me to update display name...');
    const putRes = await fetch('http://localhost:3001/api/v1/users/me', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${idToken}` },
      body: JSON.stringify({ display_name: displayName, email })
    });
    const putJson = await putRes.json();
    console.log('PUT /users/me status', putRes.status, putJson);

    // Create a child profile if parent
    console.log('Creating child profile...');
    const childRes = await fetch('http://localhost:3001/api/v1/profiles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${idToken}` },
      body: JSON.stringify({ name: 'ProdChild', age: 6 })
    });
    const childJson = await childRes.json();
    console.log('POST /profiles status', childRes.status, childJson);

    console.log('Test complete.');
  } catch (err) {
    console.error('Error during FTUE production test:', err);
    process.exit(1);
  }
})();
