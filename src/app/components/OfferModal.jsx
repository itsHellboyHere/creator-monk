"use client";

import * as React from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X, MessageCircle, Sparkles, ArrowUpRight } from "lucide-react";
import styles from "@/app/css/OfferModal.module.css";

/* ---------- Offer settings: sirf yahin badalna hai ---------- */
const OFFER = {
  id: "newyear-invite-2027", // naya offer = naya id, taaki sabko dobara dikhe
  endsAt: "2027-01-15T23:59:59+05:30", // iske baad modal apne aap band
  poster:
    "https://res.cloudinary.com/dgifa4wgb/image/upload/v1797525645/creatormonk-newyear-invite-offer_sfr0pw.jpg",
  posterAlt:
    "CreatorMonk New Year Offer: Basic Digital Invite ₹300 (40% off), Invite + Video Invite ₹1000 (50% off)",
  whatsapp:
    "https://wa.me/917827332337?text=" +
    encodeURIComponent("Hi CreatorMonk, mujhe New Year Offer wala digital invite chahiye."),
  designs:
    "https://invite.creatormonk.in/?utm_source=creatormonk.in&utm_medium=offer_modal&utm_campaign=newyear_invite_offer",
  delayMs: 1500,
};

/* In pages pe modal nahi khulega */
const HIDDEN_ON = ["/studio", "/privacy", "/wadrip-privacy"];

const EASE = [0.22, 1, 0.36, 1];
const SEEN_KEY = `cm_offer_seen_${OFFER.id}`;

function track(action) {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", action, { offer_id: OFFER.id });
  }
}

export default function OfferModal() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = React.useState(false);

  const blocked = HIDDEN_ON.some((p) => pathname.startsWith(p));

  /* Ek session mein ek hi baar, offer khatam hone tak */
  React.useEffect(() => {
    if (blocked) return;
    if (Date.now() > new Date(OFFER.endsAt).getTime()) return;
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return;
    } catch {}
    const t = setTimeout(() => {
      setOpen(true);
      track("offer_modal_view");
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}
    }, OFFER.delayMs);
    return () => clearTimeout(t);
  }, [blocked]);

  const close = React.useCallback(() => setOpen(false), []);

  /* Esc se band + background scroll lock */
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, close]);

  if (blocked) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className={styles.backdrop}
          onClick={close}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="CreatorMonk New Year Offer"
            className={styles.card}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 40, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <button className={styles.close} onClick={close} aria-label="Close offer">
              <X size={18} strokeWidth={2.4} />
            </button>

            <div className={styles.poster}>
              <Image
                src={OFFER.poster}
                alt={OFFER.posterAlt}
                fill
                sizes="(max-width: 560px) 92vw, 520px"
                priority
              />
            </div>

            <div className={styles.body}>
              <span className={styles.tag}>
                <Sparkles size={14} />
                <span>New Year Offer · Limited time</span>
              </span>

              <p className={styles.text}>
                Shaadi, mundan, janeu, birthday, har function ke liye scroll wala premium
                digital invite. Ek link, WhatsApp pe share.
              </p>

              <div className={styles.actions}>
                <a
                  href={OFFER.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.primary}
                  onClick={() => track("offer_whatsapp_click")}
                >
                  <MessageCircle size={18} />
                  <span>WhatsApp pe order karein</span>
                </a>
                <a
                  href={OFFER.designs}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.secondary}
                  onClick={() => track("offer_designs_click")}
                >
                  <span>20 designs dekhein</span>
                  <ArrowUpRight size={18} />
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
