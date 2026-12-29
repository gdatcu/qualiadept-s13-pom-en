// Modulul 13 – Page Object Model: clasa paginii Task Tracker
// Completează TODO-urile 1–7. Șterge toate TODO-urile înainte de Submit!

// TODO 1: importă tipurile Page și Locator din Playwright și exportă clasa.
// TODO 5: definește tipul Priority cu valorile 'low', 'medium' și 'high'.

class TaskTrackerPage {
  // TODO 2: câmpurile readonly cu tipul Locator (câmpul de text, prioritatea,
  //         butonul Salvează, mesajul de eroare, rândurile, spinner-ul, pop-up-ul).

  // TODO 2: constructorul primește pagina și o păstrează în this.page.
  // TODO 3: tot aici creezi locatorii semantici din M11 (placeholder, etichetă, rol).

  // TODO 4: goto() – tratează pop-up-ul, navighează relativ și așteaptă
  //         ca spinner-ul să dispară (waitFor cu starea hidden).

  // TODO 5: addTask(name, priority) – completează, alege prioritatea, salvează.

  // TODO 6: taskRow(name) – rândul care conține textul (filter cu hasText),
  //         completeTask(name) și deleteTask(name) construite pe taskRow.

  // TODO 7: clasa doar descrie pagina – asertările rămân în fișierul de teste.
}
