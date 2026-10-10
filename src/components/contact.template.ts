export function createContactTemplate(){
    const contactRef = document.querySelector('#contact');
    if(!contactRef)return;
    contactRef.innerHTML = `
     <div class="contact__layout">
            <div class="contact__info">
                <span class="contact__eyebrow">Anfrage &amp; Kontakt</span>
                <h2 class="contact__title">Ihr Projekt <em>beginnt hier.</em></h2>
                <p class="contact__intro">Schildern Sie uns Ihr Vorhaben — wir melden uns zeitnah mit einer
                    Einschätzung und einem unverbindlichen Angebot.</p>
                <div class="contact__details">
                    <div>
                        <h4>Adresse</h4>
                        Eikammsweg 10, 25821 Breklum
                    </div>
                    <div>
                        <h4>Telefon</h4>
                        +49 170 3828724
                    </div>
                    <div>
                        <h4>E-Mail</h4>
                        <a href="mailto:info@janusnova.de">info@janusnova.de</a>
                    </div>
                </div>
            </div>
            <form class="contact__form" id="contact-form">
                <label for="name">
                    <p>Name *</p>
                    <input type="text" id="name" name="name" placeholder="Ihr Name" required>
                </label>
                <label for="email">
                    <p>E-Mail *</p>
                    <input type="email" id="email" name="email" placeholder="ihre@email.de" required>
                </label>
                <label for="telefon">
                    <p>Telefon</p>
                    <input type="tel" name="telefon" id="telefon" placeholder="+49 ...">
                </label>
                <label for="leistungsbereich">
                    <p>Leistungsbereich *</p>
                    <select name="leistungsbereich" id="leistungsbereich" required>
                        <option value="">Bitte wählen</option>
                        <option value="textilveredelung">Textilveredelung</option>
                        <option value="Webdesign">Webdesign</option>
                        <option value="beides">Beides</option>
                        <option value="offen">Noch offen</option>
                    </select>
                </label>
                <label for="message">
                    <p>Ihr Projekt *</p>
                    <textarea name="message" id="message" cols="30" rows="8"
                        placeholder="Beschreiben Sie Ihr Vorhaben: Material, Motiv, Stückzahl, Wunschtermin …"
                        required></textarea>
                </label>
                <button class="button--primary" type="submit">Anfrage senden</button>
            </form>
        </div>
    `
}