import { useState, useEffect, useRef } from "react";

import { FaNodeJs, FaReact } from "react-icons/fa";
import { RiNextjsFill, RiJavascriptLine } from "react-icons/ri";
import { BiLogoTypescript, BiLogoPostgresql } from "react-icons/bi";
import { IoCloudDownloadSharp, IoCloudUploadSharp } from "react-icons/io5";
import { SiExpress, SiPrisma } from "react-icons/si";
import { GoShieldLock } from "react-icons/go";
import { GiWeightLiftingUp } from "react-icons/gi";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import styles from "./StackAnimation.module.css";

gsap.registerPlugin(ScrollTrigger);


export default function StackAnimation() {

    const tlRef = useRef<gsap.core.Timeline | null>(null);
    const [pause, setPause] = useState(false);

    // Create the timeline ONCE
    useEffect(() => {

        let upload = true;

        const tl = gsap.timeline({ repeat: -1 });

        tl
            .to('#upload', {
                duration: 3,
                onCompleteParams: ['off'],
                onComplete: toggleClouds
            })
            .to(`.${styles.sheet}`, {
                rotateX: '40deg',
                y: '-150px',
                duration: 1,
                ease: 'power3.in',
                onStartParams: [true],
                onStart: showSheetText
            }, '<3')
            .to('#sheet-3', {
                y: -150,
                duration: 1,
                ease: "power2.out",
            }, '<')
            .to('#sheet-1', {
                y: 125,
                duration: 1,
                ease: "power2.out"
            }, '<')
            .to('#sheet-2', {
                y: -15,
                duration: 1,
                ease: "power2.out"
            }, '<')
            .to(`.${styles.sheet}`, {
                rotateY: -40,
                ease: "power1.out",
            }, '<2')
            .to('#sheet-3', {
                onStartParams: [false],
                onStart: showSheetText,
                y: 0,
                duration: 0.35,
                ease: "bounce",
            }, '<2')
            .to('#sheet-2', {
                y: 0,
                duration: 0.5,
                ease: "bounce"
            }, '<')
            .to('#sheet-1', {
                y: 0,
                duration: 0.35,
                ease: "bounce",
            }, '<')
            .to(`.${styles.sheet}`, {
                rotateY: 0,
                rotateX: '0deg',
                ease: "power1.out",
                onCompleteParams: ['on'],
                onComplete: toggleClouds
            }, '<1')

        tlRef.current = tl;

        ScrollTrigger.create({
            trigger: `.${styles.animation}`,
            scroller: '#about-page',
            start: 'top bottom',
            end: 'bottom top',
            scrub: false,
            onEnter: () => tl.play(),
            onLeave: () => tl.pause(),
            onEnterBack: () => tl.play(),
            onLeaveBack: () => tl.pause(),
            id: 'tl trigger'
        });


        return () => tl.kill() as unknown as void;

        function toggleClouds(i: string) {
            const id = upload ? 'upload' : 'download';
            const other = upload ? 'download' : 'upload';

            switch (i) {
                case 'off':
                    document.getElementsByClassName('active-cloud')[0]?.classList.add(styles.hidden);
                    document.getElementsByClassName('active-cloud')[0]?.classList.remove(styles.glowPulse);
                    document.getElementById(id)?.classList.toggle('active-cloud');
                    document.getElementById(other)?.classList.toggle('active-cloud');
                    break;
                case 'on':
                    document.getElementsByClassName('active-cloud')[0]?.classList.remove(styles.hidden);
                    document.getElementsByClassName('active-cloud')[0]?.classList.add(styles.glowPulse);
                    break;
            }

            upload = !upload;
        }

        function showSheetText(on: boolean) {

            const toggleById = (ids: string[], add: boolean) =>
                ids.forEach(id => document.getElementById(id)?.classList.toggle(styles.opaque, add));

            const toggleBySelector = (selector: string, add: boolean) =>
                document.querySelector(selector)?.classList.toggle(styles.opaque, add);

            const toggleAllBySelector = (selector: string, add: boolean) =>
                document.querySelectorAll<HTMLElement>(selector)
                    .forEach(el => el.classList.toggle(styles.opaque, add));

            toggleById(['sheet-text-3', 'sheet-text-2', 'sheet-text-1'], on);   // text layers
            toggleBySelector(`.${styles.logo}`, !on);  // pre‑text
            toggleAllBySelector(`.${styles.sheetIcons}`, on);   // icon rows
        }

    }, []);


    // Control pause/play separately
    useEffect(() => {
        if (!tlRef.current) return;

        if (pause) tlRef.current.pause();
        else tlRef.current.play();
    }, [pause]);


    return (
        <div className={styles.animation}>
            {/* <input type='button' className="pause-btn" onClick={() => setPause(prev => !prev)} value={!pause ? '⏸️' : '▶️'} /> */}

            <IoCloudUploadSharp className={`${styles.cloudIcon} ${styles.glowPulse} active-cloud`} id="upload" />
            <IoCloudDownloadSharp className={`${styles.cloudIcon} ${styles.glowPulse} ${styles.hidden}`} id="download" />

            <div className={styles.sheetContainer}>
                <div className={styles.sheet} id="sheet-1">
                    <span className={styles.sheetText} id="sheet-text-1">Backend</span>
                    <div className={styles.sheetIcons}>
                        <SiExpress className={styles.sheetIcon} />
                        <SiPrisma className={styles.sheetIcon} />
                        <FaNodeJs className={styles.sheetIcon} />
                        <BiLogoPostgresql className={styles.sheetIcon} />
                    </div>
                </div>
            </div>
            <div className={styles.sheetContainer}>
                <div className={styles.sheet} id="sheet-2">
                    <div>
                        <span className={styles.sheetText} id="sheet-text-2">Authentication</span>
                    </div>
                    <div className={`${styles.sheetIcons} ${styles.sheetIconsCentered}`}>
                        <GoShieldLock className={styles.shieldIcon} />
                    </div>
                </div>
            </div>
            <div className={styles.sheetContainer}>
                <div className={styles.sheet} id="sheet-3">
                    <span className={styles.sheetText} id="sheet-text-3">Frontend</span>
                    <div className={`${styles.logo} ${styles.opaque}`}>
                        <GiWeightLiftingUp className={styles.sheetIcon} />
                        <span className={styles.logoText}>GainsDB</span>
                    </div>
                    <div className={styles.sheetIcons}>
                        <FaReact className={styles.sheetIcon} />
                        <RiNextjsFill className={styles.sheetIcon} />
                        <BiLogoTypescript className={styles.sheetIcon} />
                        <RiJavascriptLine className={styles.sheetIcon} />

                    </div>
                </div>
            </div>
        </div >
    )
}