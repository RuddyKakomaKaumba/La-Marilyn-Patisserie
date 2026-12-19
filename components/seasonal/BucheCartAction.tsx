"use client";

import { useRouter } from "next/navigation";
import CardCartButton from "../cart/CardCartButton";
import type { Product } from "../InfiniteProductCarousel";

/**
 * Bouton « Ajouter au panier » des cartes de la section Noël de l'accueil.
 * Les bûches n'ont ni format ni option : le clic ajoute directement une
 * bûche au panier (compteur mis à jour, confirmation sur le bouton). Si un
 * choix devenait nécessaire, le client est conduit à la fiche du catalogue.
 */
export default function BucheCartAction({ product }: { product: Product }) {
  const router = useRouter();
  const toCatalogue = () => router.push("/nos-creations#buches-noel");
  return (
    <CardCartButton
      product={product}
      compact
      onConfigure={toCatalogue}
      onOpen={toCatalogue}
    />
  );
}
