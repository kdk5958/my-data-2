/**
 * NEXUS TECH (넥서스 테크) 인터랙션 스크립트
 * - 모바일 내비게이션 토글 및 드로어 제어
 * - 스크롤에 따른 헤더 스타일 및 활성 메뉴 감지 (IntersectionObserver)
 * - 클립보드 원클릭 복사 (전화번호 / 이메일) 및 토스트 안내
 * - 상단 이동(Back to top) 버튼
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. 요소 참조
  const header = document.getElementById('header');
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  const mobileBackdrop = document.getElementById('mobileBackdrop');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const desktopNavLinks = document.querySelectorAll('.desktop-nav .nav-link');
  const backToTopBtn = document.getElementById('backToTop');
  const toastNotification = document.getElementById('toastNotification');
  const copyButtons = document.querySelectorAll('.copy-btn');
  const sections = document.querySelectorAll('section[id]');

  // 2. 모바일 메뉴 열기/닫기 로직
  let isMenuOpen = false;

  function toggleMobileMenu(forceState) {
    isMenuOpen = typeof forceState === 'boolean' ? forceState : !isMenuOpen;

    menuToggle.classList.toggle('is-open', isMenuOpen);
    menuToggle.setAttribute('aria-expanded', isMenuOpen.toString());

    mobileNav.classList.toggle('is-open', isMenuOpen);
    mobileNav.setAttribute('aria-hidden', (!isMenuOpen).toString());

    mobileBackdrop.classList.toggle('is-open', isMenuOpen);
    mobileBackdrop.setAttribute('aria-hidden', (!isMenuOpen).toString());

    // 메뉴가 열렸을 때 배경 스크롤 방지
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMobileMenu();
    });
  }

  if (mobileBackdrop) {
    mobileBackdrop.addEventListener('click', () => {
      toggleMobileMenu(false);
    });
  }

  // 모바일 링크 클릭 시 메뉴 닫기
  mobileNavLinks.forEach((link) => {
    link.addEventListener('click', () => {
      toggleMobileMenu(false);
    });
  });

  // ESC 키 누를 때 모바일 메뉴 닫기
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isMenuOpen) {
      toggleMobileMenu(false);
    }
  });

  // 화면 크기 복원 시 (태블릿/PC로 커질 때) 모바일 메뉴 자동 닫기
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && isMenuOpen) {
      toggleMobileMenu(false);
    }
  });

  // 3. 스크롤 제어: 헤더 그림자 및 상단 이동 버튼 노출
  function handleScroll() {
    const scrollY = window.scrollY || window.pageYOffset;

    if (header) {
      if (scrollY > 20) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }

    if (backToTopBtn) {
      if (scrollY > 350) {
        backToTopBtn.classList.add('is-visible');
      } else {
        backToTopBtn.classList.remove('is-visible');
      }
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // 초기 로드 시 1회 실행

  // 상단으로 이동 버튼 클릭 이벤트
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // 4. 스크롤 스파이 (현재 섹션 활성 링크 표시)
  if ('IntersectionObserver' in window && sections.length > 0) {
    const observerOptions = {
      root: null,
      rootMargin: '-30% 0px -60% 0px',
      threshold: 0
    };

    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          desktopNavLinks.forEach((link) => {
            if (link.getAttribute('href') === `#${id}`) {
              link.classList.add('active');
            } else {
              link.classList.remove('active');
            }
          });
        }
      });
    }, observerOptions);

    sections.forEach((sec) => sectionObserver.observe(sec));
  }

  // 5. 클립보드 복사 기능 및 토스트 팝업
  let toastTimeout = null;

  function showToast(message) {
    if (!toastNotification) return;

    toastNotification.textContent = message;
    toastNotification.classList.add('show');

    if (toastTimeout) {
      clearTimeout(toastTimeout);
    }

    toastTimeout = setTimeout(() => {
      toastNotification.classList.remove('show');
    }, 2500);
  }

  copyButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const textToCopy = btn.getAttribute('data-copy');
      if (!textToCopy) return;

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(textToCopy);
        } else {
          // 구형 브라우저 대응 Fallback
          const tempInput = document.createElement('textarea');
          tempInput.value = textToCopy;
          tempInput.style.position = 'fixed';
          tempInput.style.opacity = '0';
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand('copy');
          document.body.removeChild(tempInput);
        }

        const isPhone = textToCopy.includes('-');
        showToast(isPhone ? '전화번호가 복사되었습니다!' : '이메일 주소가 복사되었습니다!');
      } catch (err) {
        console.error('클립보드 복사 실패:', err);
        showToast('복사에 실패했습니다. 번호나 이메일을 직접 확인해주세요.');
      }
    });
  });
});
