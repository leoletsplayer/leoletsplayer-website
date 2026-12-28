/* ============================================================
   NEUEN LERNZETTEL HINZUFÜGEN

   1. Lade die HTML-Datei hoch.
   2. Schreib hier beim passenden Fach eine Zeile dazu:
        { titel: 'Thema', datei: 'thema.html' },
   3. Speichern, fertig. Er steht dann auf der Startseite und in der Übersicht.

   Wenn du willst, geht auch noch:
     info: 'Arbeit3'   kleiner Zusatz unter dem Titel
     bild: '1989'      irgendein kurzer Text, der groß als Bild gezeichnet wird, auch 'sin x' oder 'E=mc²'
                       oder eins der fertigen Bilder: welle, globus, roboter, pwm, netz, switch
                       (ohne Angabe steht dort das Kürzel vom Fach)
   ============================================================ */
const FAECHER = [
    { name: 'Physik', zettel: [
        { titel: 'Schwingungen', datei: 'Physik_Schwingungen.html', bild: 'welle' },
    ] },
    { name: 'GGK', zettel: [
        { titel: 'Weimarer Republik', datei: 'lernzettel.html', bild: '1919' },
        { titel: 'Nachkriegszeit, BRD und DDR, UNO', info: 'Klausur J2.1', datei: 'ggk_klausur_lernzettel_interaktiv.html', bild: 'globus' },
    ] },
    { name: 'IT Software', zettel: [
        { titel: 'KI: Entscheidungsbaum, Gini, Min-Max, Alpha-Beta', datei: 'Lernzettel_IT_KI_Entscheidungsbaum_MinMax.html', bild: 'roboter' },
    ] },
    { name: 'IT Hardware', zettel: [
        { titel: 'PWM, ADC, I2C', info: 'Arbeit3', datei: 'Lernzettel_IT_Hardware_PWM_ADC_I2C.html', bild: 'pwm' },
        { titel: 'Netze', info: 'Arbeit232', datei: 'Lernzettel IT-H KA J2-1 (Netze) (2).html', bild: 'netz' },
        { titel: 'Netze: Cisco, VLAN, Routing', datei: 'Lernzettel_IT_Hardware_Netze_Cisco.html', bild: 'switch' },
    ] },
    { name: 'Mathe', zettel: [] },
    { name: 'Englisch', zettel: [] },
    { name: 'Deutsch', zettel: [] },
    { name: 'Informatik', zettel: [] },
    { name: 'Ethik', zettel: [] },
    { name: 'Wirtschaft', zettel: [] },
];
