// Panier TechShop
// On charge le panier depuis panier.json, puis on affiche les lignes et les totaux

// Données de secours : si on ouvre index.html directement (file://),
// le navigateur bloque fetch(), donc on affiche ces données à la place.
const panierSecours = {
  panier: [
    { id: 1, nom: "Casque Bluetooth", prix: 59.9, quantite: 2, image: "casque.jpg" },
    { id: 3, nom: "Souris sans fil", prix: 24.5, quantite: 1, image: "souris.jpg" }
  ],
  tva: 0.19,
  fraisLivraison: 7.0
};

// ----- Données du panier (remplies après le chargement du JSON) -----
let panier = [];
let tauxTVA = 0;
let fraisLivraison = 0;

// Arrondit à 2 décimales pour l'affichage
function formater(nombre) {
  return nombre.toFixed(2);
}

// Crée une cellule <td> avec du texte
function creerCellule(texte) {
  const cellule = document.createElement("td");
  cellule.textContent = texte;
  return cellule;
}

// Construit une ligne du tableau pour un article
function creerLigne(article) {
  const ligne = document.createElement("tr");

  // Produit : petite photo + nom
  const cellProduit = document.createElement("td");
  cellProduit.innerHTML =
    '<img src="' + article.image + '" alt="' + article.nom + '" class="photo">' +
    "<span>" + article.nom + "</span>";

  // Prix unitaire
  const cellPrix = creerCellule(formater(article.prix));
  cellPrix.className = "text-center";

  // Quantité avec boutons - et +
  const cellQuantite = document.createElement("td");
  cellQuantite.className = "text-center";

  const moins = document.createElement("button");
  moins.type = "button";
  moins.className = "btn btn-sm btn-outline-secondary me-2";
  moins.textContent = "-";
  moins.dataset.action = "moins";
  moins.dataset.id = article.id;

  const valeur = document.createElement("strong");
  valeur.textContent = article.quantite;

  const plus = document.createElement("button");
  plus.type = "button";
  plus.className = "btn btn-sm btn-outline-secondary ms-2";
  plus.textContent = "+";
  plus.dataset.action = "plus";
  plus.dataset.id = article.id;

  cellQuantite.append(moins, valeur, plus);

  // Sous-total de la ligne
  const cellSousTotal = creerCellule(formater(article.prix * article.quantite));
  cellSousTotal.className = "text-end";

  // Bouton supprimer
  const cellAction = document.createElement("td");
  cellAction.className = "text-center";

  const supprimer = document.createElement("button");
  supprimer.type = "button";
  supprimer.className = "btn btn-sm btn-danger";
  supprimer.textContent = "Supprimer";
  supprimer.dataset.action = "supprimer";
  supprimer.dataset.id = article.id;

  cellAction.append(supprimer);

  ligne.append(cellProduit, cellPrix, cellQuantite, cellSousTotal, cellAction);
  return ligne;
}

// Affiche les lignes du panier (ou le message "panier vide")
function afficherPanier() {
  const corps = document.getElementById("corps-panier");
  const messageVide = document.getElementById("message-vide");
  const zoneTableau = document.getElementById("zone-tableau");

  corps.replaceChildren();

  if (panier.length === 0) {
    messageVide.classList.remove("d-none");
    zoneTableau.classList.add("d-none");
    return;
  }

  messageVide.classList.add("d-none");
  zoneTableau.classList.remove("d-none");

  panier.forEach(function (article) {
    corps.append(creerLigne(article));
  });
}

// Calcule les totaux et les affiche dans le récapitulatif
function calculerTotal() {
  let totalHT = 0;
  let nombreArticles = 0;

  panier.forEach(function (article) {
    totalHT += article.prix * article.quantite;
    nombreArticles += article.quantite;
  });

  const montantTVA = totalHT * tauxTVA;
  const livraison = panier.length > 0 ? fraisLivraison : 0;
  const totalTTC = totalHT + montantTVA + livraison;

  document.getElementById("compteur-articles").textContent = nombreArticles;
  document.getElementById("taux-tva").textContent = Math.round(tauxTVA * 100);
  document.getElementById("total-ht").textContent = formater(totalHT);
  document.getElementById("montant-tva").textContent = formater(montantTVA);
  document.getElementById("livraison").textContent = formater(livraison);
  document.getElementById("total-ttc").textContent = formater(totalTTC);
}

// Rafraîchit tout l'affichage
function mettreAJour() {
  afficherPanier();
  calculerTotal();
}

// ----- Actions sur le panier -----
function modifierQuantite(id, variation) {
  const article = panier.find(function (a) { return a.id === id; });
  if (article && article.quantite + variation >= 1) {
    article.quantite += variation;
  }
  mettreAJour();
}

function supprimerArticle(id) {
  panier = panier.filter(function (a) { return a.id !== id; });
  mettreAJour();
}

// Un seul écouteur pour tous les boutons du tableau
document.getElementById("corps-panier").addEventListener("click", function (evenement) {
  const bouton = evenement.target.closest("button");
  if (!bouton) return;

  const id = Number(bouton.dataset.id);
  if (bouton.dataset.action === "plus") modifierQuantite(id, 1);
  if (bouton.dataset.action === "moins") modifierQuantite(id, -1);
  if (bouton.dataset.action === "supprimer") supprimerArticle(id);
});

// ----- Chargement de panier.json -----
async function chargerPanier() {
  try {
    const reponse = await fetch("panier.json");

    if (!reponse.ok) {
      throw new Error("Erreur HTTP : " + reponse.status);
    }

    const donnees = await reponse.json();
    panier = donnees.panier;
    tauxTVA = donnees.tva;
    fraisLivraison = donnees.fraisLivraison;
  } catch (erreur) {
    // Si fetch échoue (ouverture directe du fichier), on utilise le secours
    console.error(erreur);
    panier = panierSecours.panier;
    tauxTVA = panierSecours.tva;
    fraisLivraison = panierSecours.fraisLivraison;
  }

  mettreAJour();
}

chargerPanier();
