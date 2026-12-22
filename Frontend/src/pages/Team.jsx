import { useCallback, useRef, useEffect, useState } from "react";
import { gsap } from "gsap";
import shekharImage from "../assets/shekhar-ceo.jpg";
import sakshiImage from "../assets/sakshi-FE.jpg";
import siyaImage from "../assets/siya-Tl.jpg";
import sanskarImage from "../assets/sanskar-test.jpg";
import sonamImage from "../assets/sonam-legals.jpg";

const team = [
  { id: 1, name: "Shekhar Barkhade", role: "Frontend Developer", image: shekharImage, color: "bg-[#0D1B2A]" },
  { id: 2, name: "Sanskar", role: "Test Engineer", image: sanskarImage, color: "bg-[#0D1B2A]" },
  { id: 3, name: "Sanjana Patel", role: "Backend Developer", image: siyaImage, color: "bg-[#0D1B2A]" },
  { id: 4, name: "Sakshi", role: "UI/UX Designer", image: sakshiImage, color: "bg-[#0D1B2A]" },
  { id: 5, name: "Ananya Sharma", role: "Project Manager", image: sonamImage, color: "bg-[#0D1B2A]" },
];

const Team3DCarousel = () => {
  const cardsRef = useRef([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const total = team.length;
  const autoPlayRef = useRef(null);

  const updateCards = useCallback(() => {
    const isMobile = window.innerWidth < 640;
    const radius = isMobile ? 100 : 220;
    const translateX = isMobile ? 70 : 150;
    const rotateY = isMobile ? 10 : 16;
    const scale = isMobile ? 0.85 : 0.75;

    cardsRef.current.forEach((card, i) => {
      if (!card) return;
      let offset = i - currentIndex;
      if (offset < -Math.floor(total / 2)) offset += total;
      if (offset > Math.floor(total / 2)) offset -= total;

      const finalRotateY = offset * rotateY;
      const finalTranslateX = offset * translateX;
      const finalTranslateZ = -Math.abs(offset) * radius + (isMobile ? 60 : 200);
      const finalScale = offset === 0 ? 1 : scale;
      const opacity = offset === 0 ? 1 : 0.4;
      const zIndex = -Math.abs(offset) + 10;

      gsap.to(card, {
        duration: 1.2,
        x: finalTranslateX,
        z: finalTranslateZ,
        rotationY: finalRotateY,
        scale: finalScale,
        opacity,
        ease: "power4.inOut",
        zIndex,
      });
    });
  }, [currentIndex, total]);

  useEffect(() => {
    updateCards();
    autoPlayRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev === total - 1 ? 0 : prev + 1));
    }, 3000);
    return () => clearInterval(autoPlayRef.current);
  }, [updateCards, total]);

  useEffect(() => {
    let resizeRaf;
    const handleResize = () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(updateCards);
    };
    window.addEventListener("resize", handleResize);
    return () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      window.removeEventListener("resize", handleResize);
    };
  }, [updateCards]);

  const prevCard = () => {
    clearInterval(autoPlayRef.current);
    setCurrentIndex((prev) => (prev === 0 ? total - 1 : prev - 1));
  };

  const nextCard = () => {
    clearInterval(autoPlayRef.current);
    setCurrentIndex((prev) => (prev === total - 1 ? 0 : prev + 1));
  };

  return (
    <div className="relative w-full max-w-6xl mx-auto py-10 sm:py-20 text-white font-sans">
      <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-center mb-8 sm:mb-12">
        Meet Our <span className="text-blue-500">Team</span>
      </h1>

      <div className="relative flex justify-center items-center perspective-[2500px] h-[18rem] sm:h-[24rem]">
        {team.map((member, index) => (
          <div
            key={member.id}
            ref={(el) => (cardsRef.current[index] = el)}
            className={`absolute w-40 h-52 sm:w-56 sm:h-72 md:w-64 md:h-80 rounded-2xl sm:rounded-3xl flex flex-col justify-center items-center text-white bg-gradient-to-br ${member.color} p-3 sm:p-6 shadow-lg sm:shadow-2xl transform-style-preserve transition-transform duration-300 hover:scale-105`}
          >
            <img
              src={member.image}
              alt={member.name}
              loading="lazy"
              decoding="async"
              className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full border-4 border-white shadow-md mb-3 sm:mb-4"
            />
            <h2 className="text-base sm:text-lg md:text-xl font-semibold text-center">
              {member.name}
            </h2>
            <p className="mt-1 text-xs text-blue-500 hover:shadow-blue-500 shadow-lg sm:text-sm md:text-base opacity-90 text-center">
              {member.role}
            </p>
          </div>
        ))}
      </div>

      <div className="flex justify-center items-center mt-10 gap-4">
        <button
          type="button"
          onClick={prevCard}
          className="px-8 py-3 bg-gray-800 hover:bg-blue-500 text-white rounded-full shadow-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-gray-600 focus:ring-opacity-50 text-sm sm:text-base w-auto"
        >
          Prev
        </button>
        <button
          type="button"
          onClick={nextCard}
          className="px-8 py-3 bg-gray-800 hover:bg-blue-500 text-white rounded-full shadow-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-gray-600 focus:ring-opacity-50 text-sm sm:text-base w-auto"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Team3DCarousel;
