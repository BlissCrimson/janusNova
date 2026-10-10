export function createAboutUsTemplate(){
    const aboutUsRef = document.querySelector('#aboutUs');
    if(!aboutUsRef)return;
    aboutUsRef.innerHTML = `
    <div class="about__layout">
            <div class="about__content">
                <span class="about__eyebrow">Über Janus Nova</span>
                <h2 class="about__title">Wo Material <em>zur Botschaft</em> wird.</h2>
                <div class="about__text">
                    <span>Janus Nova steht für Veredelung und Haltung. Seit 2026 arbeiten wir im Raum Nordfriesland
                        mit Betrieben, Vereinen, Hotels und Einzelpersonen zusammen.</span>
                    <span>Unser Fokus liegt auf Textilveredelung und Webdesign. Keine Stickerei,
                        kein klassischer Druck, keine Schilder- oder Lichtreklame.</span>
                    <span>Janus blickt in zwei Richtungen gleichzeitig: zur Tradition des Handwerks und zur Präzision
                        moderner Technologie. Nova steht für das Neue — jedes Projekt ist ein Anfang.</span>
                </div>
                <div class="about__facts">
                    <span>Eigene Werkstatt · Nordfriesland</span>
                    <span>Kurze Lieferzeiten · nach Absprache</span>
                    <span>Ab 1 Stück · Mindestmenge</span>
                </div>
            </div>
        </div>
    `
}