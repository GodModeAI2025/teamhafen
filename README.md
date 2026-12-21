# Teamhafen 1.0

## Loslegen

1. ZIP ganz entpacken und **index.html** in einem aktuellen Browser öffnen. Du landest direkt in einem leeren lokalen Bereich. Über den Namen oben links kannst du weitere Bereiche anlegen und das separate, zurücksetzbare Beispiel erkunden.
2. Unter **Einstellungen** den Bereich und deinen Anzeigenamen ändern. Im Menü mit **+** einen offenen oder privaten Kanal anlegen. Ein privater Kanal umfasst die Leitung und die bei der Anlage gewählten Mitglieder. Gäste lassen sich danach gezielt für genau einen offenen oder privaten Kanal einladen.
3. Nachrichten mit Enter senden, mit Umschalt + Enter umbrechen. Über **…** an einer Nachricht kannst du antworten, reagieren, anheften, merken und eine Aufgabe exportieren. Eigene Beiträge lassen sich bearbeiten und löschen. **⌘/Strg + K** findet Beiträge, Personen, Kanal- und Dateinamen im sichtbaren Verlauf ohne Zeitgrenze. Ein Treffer öffnet seinen Kontext. Der Zähler am Kanal umfasst neue Beiträge seit dem letzten Wechsel.
4. Zum Dateiversand die Büroklammer verwenden. Mit der Auswahl startet der Versand. Pro Datei gelten 8 MiB, pro lokalem Bereich 40 MiB Dateidaten. Die Leitung hält die Dateien für alle Berechtigten bereit. Ein Klick auf den Pfeil ruft die Datei bei ihr ab. Erst der nächste Klick speichert die lokale Kopie als Download. Öffne nur Dateien aus vertrauenswürdiger Quelle.
5. Regelmäßig unter **Einstellungen** eine Sicherung herunterladen. Die JSON-Datei enthält lesbare lokale Inhalte einschließlich Entwürfen und lokal empfangener Dateien. Bewahre sie vertraulich auf. Import legt einen separaten Bereich an. Bei einer Kopie der Leitung müssen Verbindungen neu eingerichtet werden. Für ein bereits lokal vorhandenes Mitglied oder einen vorhandenen Gast wird die zusätzliche Kopie zum getrennten Offlinearchiv.

## Gemeinsam arbeiten

- **Leitung** wählt **Verbinden → Person einladen**, vergibt einen unverwechselbaren Anzeigenamen und wählt Mitglied oder Gast. Der Name ist ein Platz, kein verifiziertes Konto. Ein Mitglied sieht alle offenen Kanäle. Für jedes Mitglied gibt es ein Direktgespräch mit der Leitung. Die Leitung vermittelt den Verlauf. Es gibt keine privaten Gespräche zwischen zwei externen Mitgliedern.
- **Einladung** vertraulich und ohne Änderung über einen selbst gewählten Weg übergeben. Die andere Person öffnet dieselbe App in einem getrennten Browserprofil und wählt **Beitreten** oder **Arbeitsbereiche → Mit Einladung beitreten**. Code einfügen, Bereich und Rolle prüfen, Antwort zurückgeben. Leitung fügt den Antwortcode ein. Beide Tabs geöffnet lassen. Codes enthalten kurzlebige Verbindungsdaten und können lokale IP-Adressen enthalten. Sie gehören weder in öffentliche Chats noch in URLs. Wer den Code bekommt, kann den zugehörigen Platz annehmen.
- **Besprechung** im freigegebenen Kanal von der Leitung starten. Mikrofon und Kamera sind zunächst aus. Geräte in der Vorschau einzeln prüfen. Andere Teilnehmende öffnen denselben Kanal und treten selbst bei. Bildschirmfreigabe ersetzt das Kamerabild, wenn der Browser sie anbietet. Die Kamera kann dabei weiterlaufen und lässt sich separat ausschalten. Jeder kann verlassen, die Leitung beendet für alle. Keine Aufnahmefunktion. Maximal eine Leitung und zwei gleichzeitig verbundene Gegenstellen. Die Leitung muss erreichbar bleiben und empfängt die weitergeleiteten Medien.
- **Wiederverbinden** über Verbinden und **Neuer Code** am bisherigen Platz. Wieder nur an dieselbe Person vergeben. Text wird nach erneuter Verbindung abgeglichen. Der Empfänger eines Dateihinweises muss die Datei aktiv abrufen. Eine unterbrochene Dateiübertragung von vorn starten. Getrennte Geräte behalten ihre bisherigen lokalen Kopien. Löschen im Verlauf entfernt weder externe Downloads noch vorhandene Sicherungen.
- **Zustellung** zeigt bei der Leitung eine Bestätigung, sobald mindestens ein berechtigter Browser den betreffenden Verlauf übernommen hat. Das belegt keine Lektüre und bei einer Datei nur den Dateihinweis. Bei anderen Teilnehmern bedeutet „Bei der Leitung“ die Übernahme durch die Leitung. „Ausstehend“ steht für lokale Beiträge ohne Bestätigung. Erneut verbinden und ggf. nicht mehr übertragbare Antworten auf gelöschte Beiträge aus dem Postausgang entfernen.

## Wenn die Verbindung stockt

Direktbetrieb nutzt WebRTC ohne externe Server. Im selben Netz zuerst Chromium verwenden. Manchmal erschweren maskierte Rechneradressen, Firewall oder Router den Aufbau. Wenn gewünscht, auf beiden Geräten in den Website-Einstellungen Mikrofon und Kamera für diese Seite erlauben und neue Codes erzeugen. Das kann im Code die lokale IP-Adresse sichtbar machen. Ein einmaliger Mikrofontest reicht dafür nicht immer aus.

Falls ein Browser lokale HTML-Dateien bei Medien oder Speicherung einschränkt, kann jede Person im entpackten Ordner lokal einen eigenen Server starten. Beispiel bei vorhandenem Python 3 mit freiem Port

    python3 -m http.server 8765 --bind 127.0.0.1

Dann [lokale App](http://127.0.0.1:8765/) im selben Browser öffnen. Mit Strg + C den Server stoppen. Nur auf dem eigenen Gerät nutzen. Datei und localhost sowie andere Ports haben je eigene Datenspeicher. Bei einem Wechsel den Verlauf vorab sichern. Auf localhost puffert der Service Worker die App für einen späteren Offline-Neustart, soweit der Browser es unterstützt.

Optional mit eigenem, vertrauenswürdigem **TURN**-Dienst über **Verbinden → Direkt · TURN einrichten** auf beiden Geräten vor der Einladung Server, Kurzzeitkennung und Kurzzeitpasswort eintragen. Beispiel für das Adressformat ist `turns:relay.example:5349?transport=tcp`. Zugang beim eigenen Betreiber besorgen. Nur einen selbst kontrollierten Server verwenden. Kein Dienst ist voreingestellt. Der Server sieht Verbindungsdaten und Verkehrsvolumen, es können Kosten entstehen. Die Verbindung nutzt danach nur Relay-Kandidaten. Der Zugang wird getrennt von Einladung, Verlauf und Sicherung im Arbeitsspeicher gehalten. Über dasselbe Menü löschen, offene Verbindungen trennen und Codes neu erzeugen.

## Daten und Grenzen

- Kein Login, Tracking, automatischer Import oder CDN. Alle benötigten Bestandteile sind lokal. Der GitHub-Link öffnet das vorgesehene private Projekt nur auf Klick.
- Pro Browserprofil und Ursprung speichert Teamhafen jeden Arbeitsbereich und den vorherigen Stand in IndexedDB. Lokale Entwürfe und Anzeigeoptionen verwenden localStorage. Gelöschte Browserdaten, privates Surfen oder volle Speicherkontingente können den Bestand gefährden. Bei temporärer Ablage sofort sichern. Die vorherige Version lässt sich in Einstellungen getrennt öffnen. Bei gleichzeitigen Tabs wird der Versionsstand vor dem Schreiben verglichen. Für Verbindungen und Änderungen möglichst einen Tab pro Bereich nutzen.
- Die Gastgrenze gilt zwischen getrennten Profilen. Ortsgleiche Browserprofile und Geräte nicht zwischen unterschiedlich berechtigten Personen teilen. Die Leitung ist die Vertrauensstelle. Es gibt keine unabhängige Identitätsprüfung und keinen Fernentzug bereits empfangener Daten.
- Suchbar ist der lokale Textverlauf einschließlich Dateinamen, keine Dateiinhalte. Umfangreiche Verläufe beanspruchen Arbeitsspeicher, Speicherplatz und Übertragungszeit. Pro Bereich sind bis zu 80 Plätze und 500 Räume vorgesehen.
- Der Aufgabenexport `arbeitsschritte/1` ist vom Sicherungsformat `teamhafen-backup/1` getrennt. Titel, Zuordnung und lokales Fälligkeitsdatum lassen sich beim Export anpassen. Vorgaben sind Priorität 2 und 30 Minuten. Keine andere App wird automatisch geöffnet oder ausgelesen.
- **Hilfe → WebMCP** bietet in kompatiblen Browsern nach Freigabe ausschließlich `teamhafen_unread` an. Eingabe `{}`, Ausgabe nach separater Bestätigung die Anzahl ungelesener Beiträge in anderen Kanälen. Mit „Zugriff beenden“, Bereichswechsel oder Schließen des Tabs endet die Freigabe. Ohne Schnittstelle die Zähler im Seitenmenü nutzen.
- Tastatur, sichtbarer Fokus, Hell/Dunkel, hoher Kontrast und reduzierte Bewegung sind berücksichtigt. Dies ist keine Zertifizierung der Barrierefreiheit.

## Herkunft und Lizenz

Die Funktionsauswahl orientiert sich an [Wispr Flow, Eintrag 12](https://wisprflow.ai/notetaker/best-productivity-apps-for-entrepreneurs). Marke, Texte, UI, SVG-Illustration und Symbole wurden eigenständig für Teamhafen erstellt. Keine kopierten Markenassets, externen Schriften oder Laufzeitbibliotheken. Für die eigenen Projektdateien wird in dieser privaten Ausgabe keine öffentliche Lizenz erteilt.

Technische Grundlagen sind [WebRTC](https://www.w3.org/TR/webrtc/), [Datenkanäle](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Using_data_channels), [Spurwechsel](https://developer.mozilla.org/en-US/docs/Web/API/RTCRtpSender/replaceTrack), [Bildschirmfreigabe](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getDisplayMedia), [IndexedDB](https://www.w3.org/TR/IndexedDB-3/) und [WebMCP](https://developer.chrome.com/docs/ai/webmcp/imperative-api).
