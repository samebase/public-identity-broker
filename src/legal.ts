// The terms and the privacy notice of the sign-in service. Each statement of the privacy notice
// follows the code of @samebase/identity-broker 0.47.0 and src/: change them together.

const CONTACT = `<a href="mailto:contact@samebase.com">contact@samebase.com</a>`;

export const terms = {
  title: "Terms of Samebase Login",
  description: "The terms of the sign-in service at login.samebase.com.",
  date: "Last updated: November 28, 2026",
  body: `<p>Samebase Login is the sign-in service at login.samebase.com. A site uses it to let people sign in with Google or GitHub. The Samebase team ("Samebase") operates it. These terms apply when your site uses the service and when you sign in through it. If you do not accept them, do not use the service.</p>

<h2>If your site uses the service</h2>
<ul>
<li>Use the service only to sign people in to your own site.</li>
<li>Your client file must be true: its name is the name of your site, and its return addresses are yours.</li>
<li>Do not pretend to be another person, site or service. Do not use the service to break the law, to deceive people, or to get into accounts or systems without permission.</li>
<li>Do not disrupt the service or go around its limits.</li>
<li>You are responsible for your site and for the personal information that it receives from the service. Tell your users what you do with it.</li>
<li>Samebase can block the host name of a site at any time. A block stops sign-ins to every site on that host.</li>
</ul>

<h2>If you sign in through the service</h2>
<ul>
<li>You must be at least 13 years old. Where the law asks for a parent's permission at a higher age, you must have it.</li>
<li>The service gives the site that you sign in to the information listed on the <a href="/privacy">Privacy</a> page. That site, not Samebase, decides what it does with it. The site's own terms apply to your use of the site.</li>
</ul>

<h2>Availability</h2>
<ul>
<li>The service is provided as available. Samebase does not promise that it stays up or stays the same. Samebase can limit, change or stop it.</li>
<li>The service depends on Google, GitHub and Cloudflare. Samebase is not responsible for their outages or decisions.</li>
</ul>

<h2>No warranty</h2>
<p>To the maximum extent permitted by law, the service is provided as-is and as-available, without warranties of any kind, whether express, implied, or statutory.</p>

<h2>Limit of liability</h2>
<p>To the maximum extent permitted by law, Samebase will not be liable for indirect, incidental, special, consequential, exemplary, or punitive damages, or for loss of profits, revenues, goodwill, data, or business opportunity, arising out of or related to your use of the service.</p>
<p>If the law does not allow some of these limits, they apply only to the maximum extent the law permits.</p>

<h2>Law and disputes</h2>
<p>Unless mandatory law requires otherwise, these terms are governed by the laws that apply to the operator of the service. Unless a different agreement between you and Samebase says otherwise, disputes related to these terms or your use of the service will be resolved by a court with competent jurisdiction.</p>

<h2>Changes</h2>
<p>Samebase can change these terms. The new text is on this page with a new date.</p>

<h2>Contact</h2>
<p>${CONTACT}</p>`,
};

export const privacy = {
  title: "Privacy of Samebase Login",
  description: "What the sign-in service at login.samebase.com does with personal information.",
  date: "Effective: November 28, 2026",
  body: `<p>This page says what the sign-in service at login.samebase.com does with personal information. The Samebase team operates the service and is its controller where that term applies. Contact: ${CONTACT}.</p>

<h2>When you sign in</h2>
<ul>
<li>You choose Google or GitHub. From that provider, the service takes your account ID there, your name, the address of your profile picture, and your email address with whether it is verified. It ignores the rest of what the provider sends. From GitHub, the service takes only a verified email address, and uses your GitHub login as your name if you have not set a name.</li>
<li>The service gives the site that you sign in to an ID for you and the name of the provider that you chose. If the site asks for them, it also gives your email address with whether it is verified, your name, and the address of your profile picture. If the site asks for a recent login, the service refuses the sign-in, because it cannot confirm one with Google or GitHub.</li>
<li>The ID is the provider's name and your account ID there, such as <code>google:1234</code>. It is the same for every site that uses the service, so those sites can tell that they have the same user.</li>
<li>The legal basis is Samebase's legitimate interest in providing the sign-in that you ask for.</li>
</ul>

<h2>What the service keeps</h2>
<ul>
<li>Your information from the provider: only while the sign-in runs. The service deletes it when the site collects the sign-in. If the site never does, the service deletes it within about half an hour. Cloudflare's storage can restore its state from any time in the last 30 days, so a deleted value stays in that history for 30 days. The service does not use that history.</li>
<li>A cookie: during a sign-in, your browser holds one cookie from the service. It holds a random value that ties the sign-in to your browser. It lasts 10 minutes, and the service deletes it when it sends you back to the site.</li>
<li>Your IP address: the service uses it only to limit sign-in starts from your network to about 30 a minute. Cloudflare's rate limiter keeps that count under your IPv4 address, or under the first half of your IPv6 address. The service does not store your IP address, and it is not in the stored log lines.</li>
<li>Log lines: the service writes a line when a site collects a sign-in, when it refuses a sign-in because of a block, a limit or the site's client file, and when a step fails. The line names the site's client file and Google or GitHub, or the reason for the refusal, or the kind of error. The service writes no name, email address, IP address or ID into a line.</li>
<li>Cloudflare stores each line in its Workers Logs with the method and the full address of the request. That address holds what the site put in it. After a failed return from Google or GitHub, it holds the code and state that they sent. Cloudflare hides long random values in the address, but not every value. Cloudflare keeps these lines for 7 days.</li>
</ul>

<h2>What the service does not do</h2>
<ul>
<li>It keeps no account or profile for you, and no record of your sign-ins.</li>
<li>It does not keep the access tokens that Google or GitHub give it. It uses them only to read your information at that moment.</li>
<li>Its pages load no ads or analytics. Cloudflare adds its bot check script to them, which can set a cookie named cf_clearance.</li>
<li>It does not sell personal information or use it for advertising.</li>
</ul>

<h2>Who receives information</h2>
<ul>
<li>The site that you sign in to. Its developer controls that copy and is responsible for it.</li>
<li>Google or GitHub, which you choose and which know that you sign in through Samebase Login.</li>
<li>Cloudflare, which runs the service.</li>
<li>Authorized Samebase staff when needed to operate and secure the service, and when the law requires it.</li>
</ul>

<h2>For a site's developer</h2>
<p>When a sign-in to your site starts, the service reads your client file. It keeps a record of your site: the address of the file, its return addresses, when the record was made, when it last read the file, until when that read counts, and the time of the last sign-in. It also keeps a count of recent sign-in starts for your host. A sign-in after the file's cache time reads the file again. That time is the one that your file sets, at most 24 hours, or 1 hour if it sets none. The service deletes the record 14 days after the last sign-in. If nobody signs in, it deletes the record 24 hours after it last read the file. It also deletes the record when the file is gone or no longer valid. If Samebase blocks your host, the service keeps the host name and the time of the block until Samebase removes the block.</p>

<h2>Your rights</h2>
<p>Depending on the law where you live, you can request access, correction, deletion, restriction, or a portable copy of your personal information. You can object to processing based on legitimate interests.</p>
<p>Email ${CONTACT} to make a request or complaint. Samebase can ask for information needed to verify your identity. You can also complain to the data protection authority that applies to you. For the copy that a site holds, ask that site.</p>

<h2>Children</h2>
<p>The service is not intended for children under 13, and Samebase does not knowingly collect their personal information. Where local law requires a parent's permission at a higher age, you must have it. Email ${CONTACT} if you believe that a child gave personal information without the required permission.</p>

<h2>International processing</h2>
<p>Samebase and Cloudflare can process information outside your country. Email ${CONTACT} for information about a specific transfer.</p>

<h2>Changes</h2>
<p>Samebase can update this page when its processing changes. Samebase will publish the new date and give more notice when the law requires it.</p>`,
};
