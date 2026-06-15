// ============================================================
// Netlify Function: Send Download Email
// Can be triggered manually or as a fallback
// ============================================================

const sendgrid = require('@sendgrid/mail');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  try {
    const { email, name, product } = JSON.parse(event.body);
    sendgrid.setApiKey(process.env.SENDGRID_API_KEY);
    const fromEmail = process.env.SENDGRID_FROM_EMAIL || 'hello@etsysellerblueprint.com';

    const downloadLink = product === 'bundle'
      ? '<li><a href="' + process.env.SITE_URL + '/pdfs/etsy-seller-blueprint.pdf">Etsy Seller Blueprint</a></li>' +
        '<li><a href="' + process.env.SITE_URL + '/pdfs/etsy-seo-mastery-guide.pdf">Etsy SEO Mastery Guide</a></li>'
      : '<li><a href="' + process.env.SITE_URL + '/pdfs/etsy-seller-blueprint.pdf">Etsy Seller Blueprint</a></li>';

    await sendgrid.send({
      to: email,
      from: fromEmail,
      subject: '📥 Your Etsy Seller Blueprint Download',
      html: `
        <h1 style="color:#F1641E;">Your Blueprint is Ready!</h1>
        <p>Hi ${name || 'there'},</p>
        <p>Here are your download links:</p>
        <ul>${downloadLink}</ul>
        <p>Happy selling!</p>
      `
    });

    return { statusCode: 200, body: JSON.stringify({ sent: true }) };
  } catch (err) {
    console.error('Send download error:', err);
    return { statusCode: 500, body: JSON.stringify({ error: 'Failed to send' }) };
  }
};