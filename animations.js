(() => {
    'use strict';

    // Les liens de projet s'ouvrent aussi sans JavaScript grâce à :target.
    const zones = document.querySelectorAll('header, main, footer, .skip');
    let origine = null;

    document.querySelectorAll('.modale-fond').forEach(fond => {
        fond.tabIndex = -1;
    });

    document.addEventListener('click', event => {
        const lien = event.target.closest('a[href^="#"]');
        if (lien && document.getElementById(lien.hash.slice(1))?.matches('.modale')) {
            origine = lien;
        }
    });

    function suivreAdresse() {
        const cible = document.getElementById(location.hash.slice(1));
        const modale = cible?.matches('.modale') ? cible : null;
        zones.forEach(zone => { zone.inert = Boolean(modale); });
        if (modale) {
            modale.querySelector('.modale-fermer').focus({ preventScroll: true });
        } else if (origine) {
            origine.focus({ preventScroll: true });
            origine = null;
        }
        if (cible?.matches('details')) cible.open = true;
    }

    document.addEventListener('keydown', event => {
        const modale = document.querySelector('.modale:target');
        if (!modale) return;
        if (event.key === 'Escape') {
            event.preventDefault();
            modale.querySelector('.modale-fermer').click();
        } else if (event.key === 'Tab') {
            const elements = modale.querySelectorAll('a[href]:not(.modale-fond), button, iframe');
            const premier = elements[0];
            const dernier = elements[elements.length - 1];
            if (event.shiftKey && document.activeElement === premier) {
                event.preventDefault();
                dernier.focus();
            } else if (!event.shiftKey && document.activeElement === dernier) {
                event.preventDefault();
                premier.focus();
            }
        }
    });

    window.addEventListener('hashchange', suivreAdresse);
    suivreAdresse();

    const formulaire = document.querySelector('.formulaire');
    if (!formulaire || !window.fetch) return;

    formulaire.addEventListener('submit', async event => {
        event.preventDefault();
        const envoyer = formulaire.querySelector('button[type="submit"]');
        const statut = formulaire.querySelector('.formulaire-statut');
        if (envoyer.disabled || !formulaire.reportValidity()) return;
        if (formulaire.elements.botcheck.checked) {
            location.hash = 'merci';
            return;
        }

        envoyer.disabled = true;
        statut.classList.remove('erreur');
        statut.hidden = false;
        statut.textContent = 'Envoi en cours…';
        try {
            const reponse = await fetch(formulaire.action, {
                method: 'POST',
                headers: { Accept: 'application/json' },
                body: new FormData(formulaire)
            });
            if (!reponse.ok || String((await reponse.json()).success) !== 'true') {
                throw new Error('Envoi refusé');
            }
            formulaire.reset();
            statut.hidden = true;
            origine = envoyer;
            location.hash = 'merci';
        } catch {
            statut.classList.add('erreur');
            statut.textContent = 'L’envoi a échoué. Réessaie ou utilise le lien e-mail dans la rubrique Contact.';
        } finally {
            envoyer.disabled = false;
        }
    });
})();
