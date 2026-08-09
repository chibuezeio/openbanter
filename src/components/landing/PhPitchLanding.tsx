"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Box, Button, Stack, Typography } from "@mui/material";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { brand } from "@/lib/theme";
import { PH_TEAMS } from "@/lib/ph-lineups";
import { LandingPitch } from "@/components/landing/LandingPitch";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const TRANSFERS: {
  name: string;
  club: string;
  from: string;
  detail: string;
  image: string;
  imageAlt: string;
  objectPosition?: string;
}[] = [
    {
      name: "Ebuka",
      club: "Kano United",
      from: "PH Pitch",
      detail:
        "Here we go! Deal agreed in principle for Ebuka to join Kano Pillars on trial. Medicals and paperwork still to complete — but the move is on.",
      image: "/landing/ebuka.jpg",
      imageAlt: "Ebuka on the pitch in training kit",
    },
    {
      name: "Tosin",
      club: "Sapele Pillars",
      from: "Team Blue",
      detail:
        "Here we go! Tosin is set for a trial in Sapele. Personal terms understood to be agreed — he leaves PH Pitch with the club’s blessing to chase the opportunity.",
      image: "/landing/tosin-v2.jpg",
      imageAlt: "Tosin on the pitch in full kit",
      objectPosition: "center top",
    },
  ];

function FootballMark({ className }: { className?: string }) {
  return (
    <Box
      className={className}
      aria-hidden
      sx={{
        width: { xs: 72, sm: 96 },
        height: { xs: 72, sm: 96 },
        willChange: "transform, opacity",
      }}
    >
      <Box
        component="svg"
        viewBox="0 0 64 64"
        sx={{ width: "100%", height: "100%", display: "block" }}
      >
        <circle
          cx="32"
          cy="32"
          r="30"
          fill="#F4F4F4"
          stroke="#0A1F44"
          strokeWidth="2.5"
        />
        <path
          fill="#0A1F44"
          d="M32 14.2 37.6 18.8 35.8 25.6H28.2L26.4 18.8 32 14.2Zm-12.4 8.6 5.2-1.4 3.4 6.2-2.6 5.8-6.4.2-3.4-6.4 3.8-4.4Zm24.8 0 3.8 4.4-3.4 6.4-6.4-.2-2.6-5.8 3.4-6.2 5.2 1.4ZM19.4 39.2l6.4.2 2.6 5.8-3.4 6.2-5.2-1.4-3.8-4.4 3.4-6.4Zm25.2.2 3.4 6.4-3.8 4.4-5.2 1.4-3.4-6.2 2.6-5.8 6.4-.2ZM32 41.8l5.4 3.2-1.8 6.2H28.4l-1.8-6.2L32 41.8Z"
        />
      </Box>
    </Box>
  );
}

export function PhPitchLanding() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const heroPlayers = gsap.utils.toArray<HTMLElement>(
        ".ph-hero-visual .ph-player"
      );
      const lineupPanels = gsap.utils.toArray<HTMLElement>(".ph-lineup-panel");

      if (reduce) {
        gsap.set(".ph-kickoff", { autoAlpha: 0 });
        gsap.set(
          [
            ".ph-hero-brand",
            ".ph-hero-copy",
            ".ph-hero-cta",
            ".ph-hero-visual",
            ".ph-hero-nav",
            ".ph-player",
          ],
          { clearProps: "all" }
        );
        return;
      }

      // Keep the ticker awake — revert/strict-mode can leave it sleeping.
      gsap.config({ autoSleep: 0 });
      gsap.ticker.wake();

      // ── Initial hidden states ──────────────────────────────────────
      gsap.set(".ph-kickoff", { autoAlpha: 1 });
      gsap.set(".ph-kickoff-shade", { scaleY: 1, transformOrigin: "50% 50%" });
      gsap.set(".ph-kickoff-ball", {
        scale: 0,
        autoAlpha: 0,
        y: 40,
        rotation: 0,
      });
      gsap.set(".ph-kickoff-label", { autoAlpha: 0, y: 18, scale: 0.92 });
      gsap.set(".ph-kickoff-ring", { scale: 0.35, autoAlpha: 0 });
      gsap.set(".ph-hero-visual", { autoAlpha: 0, scale: 1.06 });
      gsap.set(".ph-hero-nav", { autoAlpha: 0, y: -12 });
      gsap.set(".ph-hero-brand-word", { yPercent: 110 });
      gsap.set(".ph-hero-copy > *", { autoAlpha: 0, y: 28 });
      gsap.set(".ph-hero-cta", { autoAlpha: 0, y: 22 });
      gsap.set(heroPlayers, { autoAlpha: 0, y: 36, scale: 0.55 });
      gsap.set(".ph-lineup-panel .ph-player", {
        autoAlpha: 0,
        y: 40,
        scale: 0.5,
      });

      // Do NOT set overwrite on the timeline — later ball/player tweens
      // would kill earlier ones at construction time and freeze the reveal.
      const kick = gsap.timeline({
        defaults: { ease: "power3.out" },
      });

      // Ball drops → KICK OFF → curtains peel → brand + XI walkout
      kick
        .to(".ph-kickoff-ball", {
          scale: 1,
          autoAlpha: 1,
          y: 0,
          rotation: 360,
          duration: 0.7,
          ease: "back.out(1.6)",
        })
        .to(
          ".ph-kickoff-ring",
          { scale: 1.45, autoAlpha: 0.55, duration: 0.45, ease: "power2.out" },
          "-=0.45"
        )
        .to(
          ".ph-kickoff-ring",
          { scale: 2.2, autoAlpha: 0, duration: 0.5, ease: "power1.out" },
          "-=0.05"
        )
        .to(
          ".ph-kickoff-label",
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.35, ease: "power4.out" },
          "-=0.55"
        )
        .addLabel("peel", "+=0.1")
        .to(
          ".ph-kickoff-shade",
          {
            scaleY: 0,
            duration: 0.65,
            ease: "power4.inOut",
            stagger: { each: 0.045, from: "center" },
          },
          "peel"
        )
        .to(
          ".ph-kickoff-ball",
          {
            scale: 0.4,
            autoAlpha: 0,
            y: -28,
            duration: 0.3,
            ease: "power2.in",
          },
          "peel+=0.08"
        )
        .to(
          ".ph-kickoff-label",
          { autoAlpha: 0, y: -12, duration: 0.22 },
          "peel+=0.08"
        )
        .set(
          ".ph-kickoff",
          { autoAlpha: 0, pointerEvents: "none" },
          "peel+=0.5"
        )
        .to(
          ".ph-hero-visual",
          { autoAlpha: 0.55, scale: 1, duration: 0.8, ease: "power2.out" },
          "peel+=0.12"
        )
        .to(".ph-hero-nav", { autoAlpha: 1, y: 0, duration: 0.35 }, "peel+=0.18")
        .to(
          ".ph-hero-brand-word",
          { yPercent: 0, duration: 0.65, ease: "power4.out" },
          "peel+=0.22"
        )
        .to(
          ".ph-hero-copy > *",
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.42,
            stagger: 0.08,
          },
          "peel+=0.38"
        )
        .to(
          ".ph-hero-cta",
          { autoAlpha: 1, y: 0, duration: 0.38 },
          "peel+=0.52"
        )
        .to(
          ".ph-hero-visual .ph-player[data-line='gk']",
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.38,
            ease: "back.out(1.6)",
          },
          "peel+=0.48"
        )
        .to(
          ".ph-hero-visual .ph-player[data-line='def']",
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.38,
            stagger: 0.05,
            ease: "back.out(1.6)",
          },
          "peel+=0.58"
        )
        .to(
          ".ph-hero-visual .ph-player[data-line='mid']",
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.38,
            stagger: 0.05,
            ease: "back.out(1.6)",
          },
          "peel+=0.7"
        )
        .to(
          ".ph-hero-visual .ph-player[data-line='att']",
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.38,
            stagger: 0.05,
            ease: "back.out(1.6)",
          },
          "peel+=0.82"
        );

      kick.play(0);

      // ── Starting XIs — panel + walkout on scroll ────────────────────
      gsap.from(".ph-lineups-kicker > *", {
        scrollTrigger: {
          trigger: ".ph-lineups",
          start: "top 82%",
          once: true,
        },
        y: 36,
        autoAlpha: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: "power3.out",
      });

      // Pitch grass must stay visible — never fade the SVG surface (that left
      // Team Blue stuck on a white board when the tween didn't finish).
      gsap.set(".ph-lineup-panel .ph-pitch-surface", {
        autoAlpha: 1,
        clearProps: "opacity,visibility,transform",
      });

      lineupPanels.forEach((panel, i) => {
        const players = panel.querySelectorAll<HTMLElement>(".ph-player");
        const header = panel.querySelector(".ph-pitch-header");

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: panel,
            start: "top 78%",
            once: true,
          },
          defaults: { ease: "power3.out" },
        });

        // Slide the card — don't opacity-fade the whole panel (hides the pitch).
        tl.from(panel, {
          y: 56,
          duration: 0.7,
          delay: i * 0.08,
        });

        if (header) {
          tl.from(
            header,
            { y: -16, autoAlpha: 0, duration: 0.4 },
            "-=0.35"
          );
        }

        const byLine = (line: string) =>
          Array.from(players).filter((p) => p.dataset.line === line);

        tl.fromTo(
          byLine("gk"),
          { autoAlpha: 0, y: 40, scale: 0.5 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.42,
            ease: "back.out(1.7)",
          },
          "-=0.25"
        )
          .fromTo(
            byLine("def"),
            { autoAlpha: 0, y: 40, scale: 0.5 },
            {
              autoAlpha: 1,
              y: 0,
              scale: 1,
              duration: 0.42,
              stagger: 0.06,
              ease: "back.out(1.6)",
            },
            "-=0.18"
          )
          .fromTo(
            byLine("mid"),
            { autoAlpha: 0, y: 40, scale: 0.5 },
            {
              autoAlpha: 1,
              y: 0,
              scale: 1,
              duration: 0.42,
              stagger: 0.06,
              ease: "back.out(1.6)",
            },
            "-=0.2"
          )
          .fromTo(
            byLine("att"),
            { autoAlpha: 0, y: 40, scale: 0.5 },
            {
              autoAlpha: 1,
              y: 0,
              scale: 1,
              duration: 0.42,
              stagger: 0.06,
              ease: "back.out(1.6)",
            },
            "-=0.2"
          );
      });

      // ── Transfer room — stamp slam + slide ─────────────────────────
      gsap.from(".ph-transfers-kicker > *", {
        scrollTrigger: {
          trigger: ".ph-transfers",
          start: "top 80%",
          once: true,
        },
        y: 32,
        autoAlpha: 0,
        duration: 0.6,
        stagger: 0.09,
        ease: "power3.out",
      });

      gsap.utils
        .toArray<HTMLElement>(".ph-transfer-row")
        .forEach((row, index) => {
          const media = row.querySelector(".ph-transfer-media");
          const stamp = row.querySelector(".ph-transfer-stamp");
          const copy = row.querySelectorAll(".ph-transfer-copy > *");
          const fromLeft = index % 2 === 0;

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: row,
              start: "top 82%",
              once: true,
            },
            defaults: { ease: "power3.out" },
          });

          if (media) {
            tl.from(media, {
              x: fromLeft ? -48 : 48,
              autoAlpha: 0,
              scale: 1.06,
              duration: 0.75,
              ease: "power2.out",
            });
            const img = media.querySelector("img");
            if (img) {
              tl.from(
                img,
                { scale: 1.18, duration: 1.05, ease: "power2.out" },
                "<"
              );
            }
          }

          if (stamp) {
            tl.from(
              stamp,
              {
                scale: 1.8,
                rotation: -12,
                autoAlpha: 0,
                duration: 0.45,
                ease: "back.out(2.2)",
              },
              "-=0.35"
            );
          }

          tl.from(
            copy,
            {
              y: 28,
              autoAlpha: 0,
              duration: 0.5,
              stagger: 0.07,
            },
            "-=0.25"
          );
        });

      // ── Footer whistle ─────────────────────────────────────────────
      gsap.from(".ph-footer > *", {
        scrollTrigger: {
          trigger: ".ph-footer",
          start: "top 85%",
          once: true,
        },
        y: 28,
        autoAlpha: 0,
        duration: 0.55,
        stagger: 0.1,
        ease: "power3.out",
      });
    },
    { scope: root }
  );

  const green = PH_TEAMS[0]!;
  const blue = PH_TEAMS[1]!;

  return (
    <Box
      ref={root}
      component="main"
      sx={{
        minHeight: "100vh",
        bgcolor: "#E8F0E9",
        color: brand.ink,
        fontFamily: brand.fontBody,
      }}
    >
      {/* ── Hero ── */}
      <Box
        sx={{
          position: "relative",
          minHeight: { xs: "100svh", md: "100vh" },
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          bgcolor: brand.deep,
        }}
      >
        {/* Live pitch graphic as the hero plane */}
        <Box
          className="ph-hero-visual"
          sx={{
            position: "absolute",
            inset: 0,
            zIndex: 0,
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            opacity: 0.55,
            filter: "saturate(0.9)",
          }}
        >
          <Box sx={{ position: "relative", minHeight: { xs: "50%", md: "100%" } }}>
            <LandingPitch team={green} compact />
          </Box>
          <Box
            sx={{
              position: "relative",
              minHeight: { xs: "50%", md: "100%" },
              display: { xs: "none", md: "block" },
            }}
          >
            <LandingPitch team={blue} compact />
          </Box>
        </Box>
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            zIndex: 1,
            background: `
              linear-gradient(180deg, rgba(10,31,68,0.72) 0%, rgba(10,31,68,0.45) 40%, rgba(10,31,68,0.88) 100%),
              radial-gradient(ellipse 70% 45% at 50% 100%, rgba(201,162,39,0.2), transparent 55%)
            `,
          }}
        />

        {/* Kickoff reveal curtain */}
        <Box
          className="ph-kickoff"
          sx={{
            position: "absolute",
            inset: 0,
            zIndex: 5,
            pointerEvents: "auto",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              display: "grid",
              gridTemplateRows: "1fr 1fr 1fr",
            }}
          >
            {[0, 1, 2].map((i) => (
              <Box
                key={i}
                className="ph-kickoff-shade"
                sx={{
                  bgcolor: i === 1 ? "#071633" : brand.deep,
                  borderTop:
                    i > 0 ? "1px solid rgba(201,162,39,0.18)" : "none",
                  transformOrigin: "50% 50%",
                  willChange: "transform",
                }}
              />
            ))}
          </Box>
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 1.5,
              pointerEvents: "none",
              zIndex: 1,
            }}
          >
            <Box
              className="ph-kickoff-ring"
              sx={{
                position: "absolute",
                width: { xs: 120, sm: 160 },
                height: { xs: 120, sm: 160 },
                borderRadius: "50%",
                border: `2px solid ${brand.gold}`,
                opacity: 0,
              }}
            />
            <FootballMark className="ph-kickoff-ball" />
            <Typography
              className="ph-kickoff-label"
              sx={{
                fontFamily: brand.fontDisplay,
                fontSize: { xs: "1.6rem", sm: "2rem" },
                letterSpacing: "0.28em",
                color: brand.gold,
                pl: "0.28em",
              }}
            >
              KICK OFF
            </Typography>
          </Box>
        </Box>

        <Stack
          className="ph-hero-nav"
          direction="row"
          sx={{
            position: "relative",
            zIndex: 2,
            px: { xs: 2, sm: 3.5 },
            py: 2,
            justifyContent: "flex-end",
            gap: 1,
          }}
        >
          <Button
            component={Link}
            href="/match"
            size="small"
            sx={{
              color: "#fff",
              border: "1px solid rgba(255,255,255,0.45)",
              fontWeight: 700,
              "&:hover": { bgcolor: "rgba(255,255,255,0.1)" },
            }}
          >
            Match Centre
          </Button>
          <Button
            component={Link}
            href="/login"
            size="small"
            sx={{ color: "rgba(255,255,255,0.85)", fontWeight: 600 }}
          >
            Log in
          </Button>
        </Stack>

        <Box
          sx={{
            position: "relative",
            zIndex: 2,
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            px: { xs: 2, sm: 3.5, md: 5 },
            pb: { xs: 4, md: 6 },
            pt: 2,
            maxWidth: 920,
          }}
        >
          <Box
            className="ph-hero-brand"
            sx={{
              overflow: "hidden",
              mb: 1.5,
              lineHeight: 0.88,
            }}
          >
            <Typography
              className="ph-hero-brand-word"
              sx={{
                fontFamily: brand.fontDisplay,
                fontSize: { xs: "4.2rem", sm: "6.5rem", md: "8rem" },
                letterSpacing: "0.04em",
                lineHeight: 0.88,
                color: "#FFFFFF",
                display: "block",
              }}
            >
              PH PITCH
            </Typography>
          </Box>

          <Box className="ph-hero-copy">
            <Typography
              sx={{
                fontFamily: brand.fontDisplay,
                fontSize: { xs: "1.85rem", sm: "2.4rem" },
                letterSpacing: "0.06em",
                color: brand.gold,
                lineHeight: 1,
                mb: 1,
              }}
            >
              GREEN VS BLUE · NEXT WEEK
            </Typography>
            <Typography
              sx={{
                maxWidth: 420,
                fontSize: { xs: 15, sm: 17 },
                lineHeight: 1.45,
                color: "rgba(255,255,255,0.88)",
                mb: 2.5,
              }}
            >
              The starting XIs are set. Rate the squad, vote Man of the Match,
              and talk mess before kick-off.
            </Typography>
          </Box>

          <Stack
            className="ph-hero-cta"
            direction={{ xs: "column", sm: "row" }}
            spacing={1.25}
          >
            <Button
              component={Link}
              href="/match"
              variant="contained"
              size="large"
              sx={{
                bgcolor: brand.gold,
                color: brand.deep,
                fontWeight: 800,
                letterSpacing: "0.06em",
                px: 2.5,
                "&:hover": { bgcolor: "#D4B03A" },
              }}
            >
              Open Match Centre
            </Button>
            <Button
              component={Link}
              href="/predictions"
              variant="outlined"
              size="large"
              sx={{
                borderColor: "rgba(255,255,255,0.55)",
                color: "#fff",
                fontWeight: 700,
                "&:hover": {
                  borderColor: "#fff",
                  bgcolor: "rgba(255,255,255,0.08)",
                },
              }}
            >
              Live predictions
            </Button>
          </Stack>
        </Box>
      </Box>

      {/* ── Built lineups ── */}
      <Box
        className="ph-lineups"
        sx={{
          px: { xs: 2, sm: 3, md: 4 },
          py: { xs: 5, md: 7 },
          maxWidth: 1100,
          mx: "auto",
        }}
      >
        <Box className="ph-lineups-kicker">
          <Typography
            sx={{
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.2em",
              color: brand.accent,
              mb: 0.75,
            }}
          >
            STARTING XIs
          </Typography>
          <Typography
            sx={{
              fontFamily: brand.fontDisplay,
              fontSize: { xs: "2.4rem", md: "3.2rem" },
              letterSpacing: "0.04em",
              lineHeight: 0.95,
              color: brand.ink,
              mb: 1,
            }}
          >
            BOTH TEAMS NAMED
          </Typography>
          <Typography
            sx={{
              maxWidth: 480,
              color: brand.inkSoft,
              fontSize: 15,
              mb: { xs: 3, md: 4 },
            }}
          >
            Team Green and Team Blue lock in 4-3-3 for next week&apos;s game.
          </Typography>
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            gap: { xs: 2, md: 2.5 },
          }}
        >
          {[green, blue].map((team) => (
            <Box
              key={team.key}
              className="ph-lineup-panel"
              sx={{
                border: `1px solid ${brand.line}`,
                bgcolor: brand.surface,
                overflow: "hidden",
                height: { xs: 520, sm: 580, md: 620 },
              }}
            >
              <LandingPitch team={team} />
            </Box>
          ))}
        </Box>
      </Box>

      {/* ── Transfer news ── */}
      <Box
        className="ph-transfers"
        sx={{
          bgcolor: brand.deep,
          color: "#fff",
          px: { xs: 2, sm: 3, md: 4 },
          py: { xs: 5, md: 7 },
        }}
      >
        <Box sx={{ maxWidth: 1100, mx: "auto" }}>
          <Box className="ph-transfers-kicker">
            <Typography
              sx={{
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: "0.2em",
                color: brand.gold,
                mb: 0.75,
              }}
            >
              EXCLUSIVE · TRANSFER ROOM
            </Typography>
            <Typography
              sx={{
                fontFamily: brand.fontDisplay,
                fontSize: { xs: "2.4rem", md: "3.2rem" },
                letterSpacing: "0.04em",
                lineHeight: 0.95,
                mb: 1,
              }}
            >
              HERE WE GO
            </Typography>
            <Typography
              sx={{
                maxWidth: 480,
                color: "rgba(255,255,255,0.7)",
                fontSize: 15,
                mb: { xs: 3.5, md: 4.5 },
              }}
            >
              Breaking from the PH Pitch desk — two trial moves are done deals in
              principle before next week&apos;s kick-off.
            </Typography>
          </Box>

          <Stack spacing={{ xs: 4, md: 5.5 }}>
            {TRANSFERS.map((transfer, index) => (
              <Box
                key={transfer.name}
                className="ph-transfer-row"
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: index % 2 === 1 ? "1fr 1.15fr" : "1.15fr 1fr",
                  },
                  gap: { xs: 2, sm: 3.5 },
                  alignItems: "center",
                }}
              >
                <Box
                  className="ph-transfer-media"
                  sx={{
                    position: "relative",
                    width: "100%",
                    aspectRatio: "4 / 5",
                    overflow: "hidden",
                    order: { xs: 0, sm: index % 2 === 1 ? 1 : 0 },
                    maxWidth: { sm: 420 },
                    justifySelf: {
                      sm: index % 2 === 1 ? "end" : "start",
                    },
                  }}
                >
                  <Image
                    src={transfer.image}
                    alt={transfer.imageAlt}
                    fill
                    sizes="(max-width: 600px) 100vw, 420px"
                    style={{
                      objectFit: "cover",
                      objectPosition: transfer.objectPosition ?? "center top",
                    }}
                  />
                </Box>
                <Box
                  className="ph-transfer-copy"
                  sx={{ order: { xs: 1, sm: index % 2 === 1 ? 0 : 1 } }}
                >
                  <Typography
                    className="ph-transfer-stamp"
                    sx={{
                      display: "inline-block",
                      fontSize: 11,
                      fontWeight: 800,
                      letterSpacing: "0.16em",
                      color: brand.deep,
                      bgcolor: brand.gold,
                      px: 1,
                      py: 0.4,
                      mb: 1.25,
                      transformOrigin: "left center",
                    }}
                  >
                    HERE WE GO
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: brand.fontDisplay,
                      fontSize: { xs: "2.6rem", md: "3.4rem" },
                      letterSpacing: "0.04em",
                      lineHeight: 0.92,
                      mb: 0.35,
                    }}
                  >
                    {transfer.name.toUpperCase()}
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: brand.fontDisplay,
                      fontSize: { xs: "1.2rem", md: "1.45rem" },
                      letterSpacing: "0.05em",
                      color: brand.gold,
                      mb: 0.35,
                    }}
                  >
                    {transfer.from.toUpperCase()} → {transfer.club.toUpperCase()}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: 12,
                      fontWeight: 700,
                      letterSpacing: "0.14em",
                      color: "rgba(255,255,255,0.45)",
                      mb: 1.35,
                    }}
                  >
                    TRIAL · DEAL AGREED IN PRINCIPLE
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: 16,
                      lineHeight: 1.55,
                      color: "rgba(255,255,255,0.88)",
                      maxWidth: 400,
                    }}
                  >
                    {transfer.detail}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Stack>
        </Box>
      </Box>

      <Box
        className="ph-footer"
        sx={{
          px: { xs: 2, sm: 3 },
          py: { xs: 5, md: 6 },
          textAlign: "center",
          background: "linear-gradient(180deg, #DCEADF 0%, #E8F0E9 100%)",
        }}
      >
        <Typography
          sx={{
            fontFamily: brand.fontDisplay,
            fontSize: { xs: "2.2rem", md: "2.8rem" },
            letterSpacing: "0.05em",
            color: brand.ink,
            mb: 1,
          }}
        >
          SEE YOU NEXT WEEK
        </Typography>
        <Typography sx={{ color: brand.inkSoft, mb: 2.5, fontSize: 15 }}>
          Drop your ratings before the whistle.
        </Typography>
        <Button
          component={Link}
          href="/match"
          variant="contained"
          size="large"
          sx={{
            bgcolor: brand.deep,
            fontWeight: 800,
            letterSpacing: "0.06em",
            px: 3,
            "&:hover": { bgcolor: brand.deepSoft },
          }}
        >
          Enter Match Centre
        </Button>
      </Box>
    </Box>
  );
}
