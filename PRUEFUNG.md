# Prüfbuch · Teamhafen 1.0

Stand 21. Dezember 2026 auf macOS. Auslieferungsstand über SHA-256 eindeutig zuordenbar.

| Datei | SHA-256 |
| --- | --- |
| index.html | a38584ab53c4efd42687eb7427edeff103ae8535bf46d01141ad1b896e782e36 |
| sw.js | 081562811684ddb3b636320081673cdc4ad4659e7c3b65d6cbc42b7a510c9e12 |
| Teamhafen.zip | 7bb46925aad5b494202dd8ae92e271065fade8d1c2175bcd4fd29509206e9060 |

Der Quellstand enthält den Browserlauf in `tests/check.cjs`. Das lokale ZIP liefert index.html, sw.js und die deutsche Anleitung. Nach dem Entpacken wurden alle drei Dateien byteweise gegen das Original verglichen. Das Prüfskript erhält mit APP den entpackten Ordner und stellt ausschließlich die HTML-Datei und den Service Worker auf einem freien Loopback-Port bereit. Frische, getrennte Browserkontexte haben jeweils eigene Daten und Berechtigungen. Die Browserläufe erfolgen nacheinander. Es werden nur synthetische Namen und Inhalte verwendet.

## Funktionen und Belege

| Ziel | Probe und beobachtete Wirkung |
| --- | --- |
| Leerstart und Beispiel | Direkter Einstieg in „Allgemein“, Beispiel geöffnet und zurückgesetzt, eigener Bereich weiterhin vorhanden. Neuen Bereich „Küste“ erstellt und eigenen Anzeigenamen geändert. |
| Desktop und Mobil | Chromium und WebKit über Datei und HTTP. Je 1360 × 840, 320 × 640, 390 × 844 und 720 × 340. Verlauf und Thread, Menü, Eingabe, Dunkelmodus und hoher Kontrast per Screenshots geprüft. Ein überstehender Sendeknopf im Querformat wurde korrigiert. |
| Chat | Enter sendet eigenen Text. Bearbeiten, Merken, Anheften, Reaktion, Thread, Erwähnung, Emoji, Löschen und Kontextsprung über die Oberfläche. HTML-Testtext bleibt Text. |
| Suche | Volltext findet eine Threadantwort und öffnet sie im Ursprungskontext. Die Gastsuche nach „PRIVAT“ bleibt leer. Die Dateiliste ist über das Menü erreichbar. |
| Kanäle und Direktgespräch | Mitglied kann die Direktnachricht der Leitung und einen explizit freigegebenen privaten Kanal lesen. Zweiter offener Kanal ist für den Gast ebenfalls unsichtbar. Ein neuer Text vom Gast erscheint beim Mitglied. |
| Gastschutz | Zugriff auf einen Kanal durch die Leitung vor dem Versand gefiltert. Eingehende Datenpakete des Gastprofils im Test im Speicher erfasst. Kein interner Text, privater oder zweiter Kanalname, keine interne Datei-ID und kein interner Dateiname in den Paketen oder der Sicherung. Unzulässiger Beitrag in den privaten Kanal wurde zurückgewiesen. Eine nicht berechtigte Dateianfrage führte zur Trennung. |
| Offlinebetrieb und Wiederverbindung | Service Worker bereit, Browserkontext offline gesetzt und App neu geladen. Lokaler Verlauf und Entwurf bleiben erhalten. Nach Trennung sendet der Gast einen ausstehenden Beitrag. Erneute Einladung für denselben Platz bringt auch den zwischenzeitlichen Beitrag der Leitung, keine doppelte ID. Die Gastgrenze bleibt bestehen. |
| Dateien | Datei mit 300.011 Bytes vom Mitglied zur Leitung, anschließend durch den Gast angefordert. Downloads an beiden Enden bytegleich. Empfang bestätigt, Abbruch einer laufenden 5.000.000-Byte-Übertragung und Ablehnung von 8 MiB + 1 Byte geprüft. Der Abbruchknopf bleibt während der Fortschrittsanzeige stabil. |
| Medien | Drei Chromium-Profile mit künstlichen Kameras und Mikrofonen. Über echte WebRTC-Verbindungen pro Teilnehmer zwei eingehende Audio- und zwei Videoströme mit empfangenen Bytes. Videoelemente haben Bildbreite. Mikrofon und Kamera einzeln geschaltet. Testbildschirm freigegeben, sendende Spur gewechselt, Freigabe beendet und Spur im Zustand ended. Nach Gesprächsende sind alle aufgezeichneten lokalen Testspuren beendet. Für den privaten Kanal erhielt das Mitglied eine Einladung und der Gast keine. |
| Direkt und Relay | Direkt mit erteilten Medienrechten und ohne ICE-Dienst. Separat eigener coturn nur auf Loopback mit neuen Zugangsdaten und freien UDP-Ports. Im Relaylauf waren beide ausgewählten Kandidatentypen jeder Verbindung laut getStats relay. Zugangsdaten weder in den Einladungscodes noch im geprüften Gastverkehr oder Export. Testprozess danach beendet. |
| Verschiedene Engines | Chromium als Leitung, WebKit als Mitglied über denselben isolierten TURN-Testaufbau. Texte in beide Richtungen, 95.001 Bytes von WebKit zu Chromium im Download verglichen, künstliches Chromium-Videobild in WebKit empfangen. |
| Schutz vor Datenverlust | Zwei Tabs derselben Chromium-Ablage. Nachricht in beide Richtungen ohne Reload, anderer Entwurf blieb erhalten. Abbruch von Tab B per Page.crash und Neustart im selben Profil brachten Entwurf und Verlauf zurück. Bei konkurrierenden Versionsständen verweigert die Schreibtransaktion ein blindes Überschreiben. |
| Sicherung | Echter JSON-Download in ein frisches Profil eingelesen. Verlauf, Entwurf und separat auch Datei inklusive Bytevergleich geprüft. Ungültige ID und veränderte Dateidaten abgewiesen. Vorherigen automatischen Stand als separaten Bereich geöffnet. |
| Aufgaben | Tatsächlicher Download im Format arbeitsschritte/1. Nachrichten-ID mit Präfix teamhafen-, lokales Fälligkeitsdatum 2027-01-19 und Formatkennung im JSON geprüft. |
| WebMCP | Chromium mit --enable-blink-features=WebMCP, auf Datei und localhost. document.modelContext.getTools() meldet zunächst keine Werkzeuge, nach Freigabe ausschließlich teamhafen_unread. executeTool(tool, {}) gibt nach Ablehnung „Keine Freigabe“ und nach Zustimmung „1“ für den synthetischen ungelesenen Beitrag zurück. Nach Widerruf null Werkzeuge. Ohne Flag fehlt die API und der Freigabeknopf wird ausgeblendet. |

## Grenzen

- Direktaufbau mit maskierten lokalen Rechneradressen stockte in diesen automatisierten Chromium-Profilen ohne erteilte Medienrechte. Ein kurzer Mikrofontest hat das allein nicht behoben. Mit gewährten Medienrechten auf Datei und localhost funktionierte der direkte Austausch. Der separate TURN-Test kam ohne vorab freigegebene Medienrechte aus.
- Lokale Browser unter Playwright, keine zwei physischen Geräte oder voneinander entfernte Netze. Keine produktiven TURN-Anbieter, keine Tests von Internet-Routing, NAT-Varianten, TURN über TLS oder kommerziellen Diensten. Das Test-Relay auf Loopback ist keine Vorlage für einen öffentlich erreichbaren Server.
- Kamera, Mikrofon und Bildschirm des Konferenztests sind Browser-Testquellen. Empfangene Daten, Videobilder, Umschalten und Beenden wurden geprüft, weder reale Tonqualität noch physische Kamera, Betriebssystemauswahl, mobile Hardware oder Assistenztechniken. Die WebKit-Gegenprobe belegt den Videoempfang, keine vollständige Drei-Wege-Konferenz in WebKit.
- Keine vollständige Prüfung aller Browserdialoge, Speicherkontingente, Langzeitverläufe, mehrerer gleichzeitiger Schreibkonflikte oder sämtlicher Kombinationen aus Rollen, Geräten und Laufzeitfehlern. Kein unabhängiges Sicherheits- oder Barrierefreiheitsaudit.

## Wiederholung

Tests erfordern Node.js und ein separat vorhandenes [Playwright 1.66.0](https://github.com/microsoft/playwright) mit Chromium 160.0.8195.19 und WebKit 27.2. Für den Relaytest den Pfad zu einem separat gebauten [coturn 4.6.3](https://github.com/coturn/coturn/tree/4.6.3) über RELAY angeben und einen eigenen temporären Ordner über TMPDIR setzen. Playwright steht unter Apache-2.0, coturn unter BSD-3-Clause. Beide sind ausschließlich Prüfwerkzeuge und kein Bestandteil der App.

```sh
node tests/check.cjs chromium
node tests/check.cjs webkit
node tests/check.cjs normal
node tests/check.cjs mcp
node tests/check.cjs crash
FILE=1 node tests/check.cjs rtc
node tests/check.cjs rtc
RELAY=/pfad/zum/turnserver node tests/check.cjs rtc
RELAY=/pfad/zum/turnserver node tests/check.cjs cross
```

Der Schalter FILE=1 prüft die RTC-Verbindung direkt von der lokalen Datei. APP setzt den App-Ordner, OUT das Verzeichnis für lokale Prüfbilder. Einladungen und Netzwerkadressen sind aus den Testprotokollen ausgeschlossen. Für die Funktions- und Dokumentationsquellen siehe [Anleitung](README.md).
