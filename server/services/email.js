const { Resend } = require('resend');
const PDFDocument = require('pdfkit');

const resend = new Resend(process.env.RESEND_API_KEY);

function buildInvoicePDF(order, addr) {
    return new Promise((resolve, reject) => {
        const chunks = [];
        const doc = new PDFDocument({ margin: 50, size: 'A4' });

        doc.on('data', c => chunks.push(c));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);

        const tax = order.total * 0.2;
        const ht = order.total - tax;
        const id = order.id;

        doc.fontSize(22).font('Helvetica-Bold').text('ALTHEA SYSTEMS', 50, 50);
        doc.fontSize(10).font('Helvetica').fillColor('#666')
            .text('12 Avenue de la Médecine, 75015 Paris', 50, 80)
            .text('contact@althea-systems.com', 50, 95);

        doc.fontSize(22).font('Helvetica-Bold').fillColor('#000')
            .text('FACTURE', 400, 50, { align: 'right' });
        doc.fontSize(10).font('Helvetica').fillColor('#444')
            .text(`N° ${String(id).padStart(6, '0')}`, 400, 80, { align: 'right' })
            .text(`Date : ${new Date(order.createdAt).toLocaleDateString('fr-FR')}`, 400, 95, { align: 'right' });

        doc.moveTo(50, 120).lineTo(545, 120).strokeColor('#ddd').stroke();

        doc.fontSize(10).font('Helvetica-Bold').fillColor('#000').text('Facturé à :', 50, 135);
        doc.font('Helvetica').fillColor('#444')
            .text(`${addr.firstName || ''} ${addr.lastName || ''}`, 50, 150)
            .text(addr.address || '', 50, 165)
            .text(`${addr.zipCode || ''} ${addr.city || ''}`, 50, 180)
            .text(addr.email || '', 50, 195);

        const tableTop = 230;
        doc.rect(50, tableTop, 495, 22).fill('#f0f0f0');
        doc.fontSize(9).font('Helvetica-Bold').fillColor('#000')
            .text('Désignation', 55, tableTop + 7)
            .text('Qté', 350, tableTop + 7, { width: 50, align: 'right' })
            .text('Prix unitaire', 400, tableTop + 7, { width: 80, align: 'right' })
            .text('Total HT', 480, tableTop + 7, { width: 65, align: 'right' });

        let y = tableTop + 30;
        doc.font('Helvetica').fillColor('#222').fontSize(9);
        order.items.forEach((item, i) => {
            if (i % 2 === 0) doc.rect(50, y - 4, 495, 20).fill('#fafafa');
            doc.fillColor('#222')
                .text(item.name, 55, y)
                .text(String(item.quantity), 350, y, { width: 50, align: 'right' })
                .text(`${item.price.toFixed(2)} €`, 400, y, { width: 80, align: 'right' })
                .text(`${(item.price * item.quantity).toFixed(2)} €`, 480, y, { width: 65, align: 'right' });
            y += 22;
        });

        y += 10;
        doc.moveTo(50, y).lineTo(545, y).strokeColor('#ddd').stroke();
        y += 15;
        doc.fontSize(10).font('Helvetica').fillColor('#444')
            .text('Sous-total HT', 380, y)
            .text(`${ht.toFixed(2)} €`, 480, y, { width: 65, align: 'right' });
        y += 18;
        doc.text('TVA (20%)', 380, y)
            .text(`${tax.toFixed(2)} €`, 480, y, { width: 65, align: 'right' });
        y += 18;
        doc.font('Helvetica-Bold').fillColor('#000').fontSize(12)
            .text('Total TTC', 380, y)
            .text(`${order.total.toFixed(2)} €`, 480, y, { width: 65, align: 'right' });

        doc.fontSize(8).font('Helvetica').fillColor('#aaa')
            .text('Althea Systems SAS — SIRET 000 000 000 00000 — TVA FR00000000000', 50, 760, { align: 'center', width: 495 });

        doc.end();
    });
}

exports.sendWelcome = async ({ name, email }) => {
    try {
        const html = `
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Inter,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:40px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">

        <tr><td style="background:#0a0a0a;padding:32px 40px;">
          <h1 style="margin:0;color:#fff;font-size:22px;letter-spacing:2px;">ALTHEA<span style="color:#4CAF50;">.SYSTEMS</span></h1>
        </td></tr>

        <tr><td style="padding:40px;">
          <h2 style="margin:0 0 16px;color:#111;font-size:24px;">Bienvenue, ${name} 👋</h2>
          <p style="margin:0 0 16px;color:#555;font-size:15px;line-height:1.6;">
            Votre compte Althea Systems a bien été créé. Vous avez maintenant accès à notre catalogue de dispositifs médicaux certifiés.
          </p>

          <div style="background:#f9f9f9;border-radius:8px;padding:20px 24px;margin:28px 0;border-left:4px solid #4CAF50;">
            <p style="margin:0 0 8px;font-size:14px;color:#333;font-weight:600;">Votre espace client vous permet de :</p>
            <ul style="margin:0;padding-left:18px;color:#555;font-size:14px;line-height:2;">
              <li>Suivre vos commandes en temps réel</li>
              <li>Télécharger vos factures PDF</li>
              <li>Gérer vos adresses de livraison</li>
            </ul>
          </div>

          <p style="margin:0;font-size:13px;color:#888;">Pour toute question, contactez-nous à <a href="mailto:contact@althea-systems.com" style="color:#4CAF50;">contact@althea-systems.com</a>.</p>
        </td></tr>

        <tr><td style="background:#f0f0f0;padding:20px 40px;text-align:center;">
          <p style="margin:0;font-size:12px;color:#999;">Althea Systems SAS · 12 Avenue de la Médecine, 75015 Paris</p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;

        const { data, error } = await resend.emails.send({
            from: 'Althea Systems <onboarding@resend.dev>',
            to: email,
            subject: 'Bienvenue sur Althea Systems',
            html,
        });

        if (error) {
            console.error('📧  Resend welcome error:', error.message);
        } else {
            console.log(`📧  Email de bienvenue envoyé à ${email} (id: ${data.id})`);
        }
    } catch (err) {
        console.error('📧  Welcome email error:', err.message);
    }
};

exports.sendOrderConfirmation = async (order, addr) => {
    try {
        const to = addr.email;
        if (!to) {
            console.warn('📧  Pas d\'email destinataire, confirmation non envoyée.');
            return;
        }

        const pdfBuffer = await buildInvoicePDF(order, addr);

        const tax = order.total * 0.2;
        const ht = order.total - tax;

        const itemsHtml = order.items.map(item => `
            <tr>
                <td style="padding:10px 8px;border-bottom:1px solid #eee;">${item.name}</td>
                <td style="padding:10px 8px;border-bottom:1px solid #eee;text-align:center;">${item.quantity}</td>
                <td style="padding:10px 8px;border-bottom:1px solid #eee;text-align:right;">${(item.price * item.quantity).toFixed(2)} €</td>
            </tr>`).join('');

        const html = `
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Inter,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:40px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">

        <tr><td style="background:#0a0a0a;padding:32px 40px;">
          <h1 style="margin:0;color:#fff;font-size:22px;letter-spacing:2px;">ALTHEA<span style="color:#4CAF50;">.SYSTEMS</span></h1>
        </td></tr>

        <tr><td style="padding:40px;">
          <h2 style="margin:0 0 8px;color:#111;font-size:24px;">Commande confirmée ✓</h2>
          <p style="margin:0 0 24px;color:#666;">Merci ${addr.firstName || ''}, votre commande <strong>#${order.id}</strong> a bien été reçue.</p>

          <div style="background:#f9f9f9;border-radius:8px;padding:16px 20px;margin-bottom:28px;border-left:4px solid #4CAF50;">
            <p style="margin:0;font-size:14px;color:#444;">
              📦 Livraison prévue à <strong>${addr.city || ''}</strong><br>
              ${addr.address || ''}, ${addr.zipCode || ''} ${addr.city || ''}
            </p>
          </div>

          <h3 style="margin:0 0 12px;font-size:16px;color:#111;">Récapitulatif</h3>
          <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px;">
            <thead>
              <tr style="background:#f0f0f0;">
                <th style="padding:10px 8px;text-align:left;color:#555;font-weight:600;">Article</th>
                <th style="padding:10px 8px;text-align:center;color:#555;font-weight:600;">Qté</th>
                <th style="padding:10px 8px;text-align:right;color:#555;font-weight:600;">Montant</th>
              </tr>
            </thead>
            <tbody>${itemsHtml}</tbody>
          </table>

          <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px;font-size:14px;">
            <tr><td style="padding:4px 8px;color:#777;">Sous-total HT</td><td style="padding:4px 8px;text-align:right;color:#777;">${ht.toFixed(2)} €</td></tr>
            <tr><td style="padding:4px 8px;color:#777;">TVA (20%)</td><td style="padding:4px 8px;text-align:right;color:#777;">${tax.toFixed(2)} €</td></tr>
            <tr style="border-top:2px solid #111;">
              <td style="padding:10px 8px;font-weight:700;font-size:16px;">Total TTC</td>
              <td style="padding:10px 8px;text-align:right;font-weight:700;font-size:16px;color:#4CAF50;">${order.total.toFixed(2)} €</td>
            </tr>
          </table>

          <p style="margin:32px 0 0;font-size:13px;color:#888;">La facture est jointe à cet email. Vous pouvez également la télécharger depuis votre espace client.</p>
        </td></tr>

        <tr><td style="background:#f0f0f0;padding:20px 40px;text-align:center;">
          <p style="margin:0;font-size:12px;color:#999;">Althea Systems SAS · 12 Avenue de la Médecine, 75015 Paris<br>contact@althea-systems.com</p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;

        const { data, error } = await resend.emails.send({
            from: 'Althea Systems <onboarding@resend.dev>',
            to,
            subject: `Confirmation de commande #${order.id} — Althea Systems`,
            html,
            attachments: [{
                filename: `facture-${order.id}.pdf`,
                content: pdfBuffer,
            }],
        });

        if (error) {
            console.error('📧  Resend error:', error.message);
        } else {
            console.log(`📧  Email de confirmation envoyé à ${to} (id: ${data.id})`);
        }
    } catch (err) {
        console.error('📧  Email error:', err.message);
    }
};
