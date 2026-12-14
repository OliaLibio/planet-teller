// Angaben zum Anbieter – stehen nur hier und erscheinen in Impressum, Datenschutz und Fußzeile.
// null = fehlt noch (wird gelb markiert). "" = gibt es nicht (Zeile wird weggelassen).
window.FIRMA = {
  name: null,          // vollständiger Name mit Rechtsform, z. B. „Muster Ltd“
  strasse: null,       // Straße und Hausnummer des eingetragenen Sitzes
  ort: null,           // Postleitzahl und Ort
  direktor: null,      // Vertretungsberechtigte Person(en), z. B. Director
  registernr: null,    // Registernummer, z. B. „HE 123456“
  ust: null,           // USt-IdNr. / VAT, z. B. „CY12345678X“ – "" wenn keine
  email: null,         // E-Mail für Kontakt
  telefon: "",         // freiwillig
  inhalt: "",          // freiwillig: verantwortliche Person für den Inhalt (Name, Anschrift)
  serverRegion: "EU (Frankfurt am Main)"   // Standort der Supabase-Datenbank, z. B. „EU (Frankfurt)“ – steht im Supabase-Dashboard unter Project Settings
};

// Kontaktformular: speichert Anfragen in der Supabase-Tabelle kontakt_anfragen (siehe ../kontakt-einrichtung.sql).
// bereit erst auf true stellen, wenn die Tabelle angelegt ist – vorher zeigt das Formular einen Hinweis.
window.FORMULAR = {
  bereit: true,
  url: "https://nwtxanmcrodxdowjxben.supabase.co",
  key: "sb_publishable_bD3YINirOrERVzgYiFq-VA_hcL31piG"   // öffentlicher Schlüssel, Schutz über Row Level Security
};
