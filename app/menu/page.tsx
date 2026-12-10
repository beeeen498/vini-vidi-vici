import LazySection from "@/components/menu/LazySection/LazySection";
import styles from "./menu.module.scss";
import MenuCategorySelector from "@/components/menu/MenuCategorySelector/MenuCategorySelector";
import FoodItemCard from "@/components/menu/FoodItemCard/FoodItemCard";
import DrinkItemCard from "@/components/menu/DrinkItemCard/DrinkItemCard";
import BackToTop from "@/components/menu/BackToTop/BackToTop";
import menuData from "@/components/menu/data/menuData";
import Image from "next/image";

// Server component: the menu is plain content. Only the parts that react to
// the visitor (category bar, cards' scroll animations, back to top) run in
// the browser.
export default function Menu() {
  return (
    <div className={styles.menuPage} id="menuPage">
      {/* noise filter */}
      <div className={styles.noiseFilter}></div>

      <BackToTop />

      {/* title */}
      <div className={styles.menuTitleContainer}>
        <h2>OUR MENU</h2>
        <h3>Savor the Taste of Italy</h3>
        <p>
          Explore our carefully crafted menu featuring fresh ingredients,
          <br />
          authentic recipes, and timeless Italian dishes to satisfy your
          cravings.
        </p>
      </div>

      <MenuCategorySelector />

      <div className={styles.mainMenu}>
        {/* FOOD */}
        <div className={styles.menuItems}>
          {menuData.food.map((category) => (
            <LazySection
              key={category.id}
              id={category.id}
              className={styles.foodCategory}
            >
              {/* decoration */}
              <div className={styles.categoryDecoration}>
                <Image
                  src="/images/Menu/royal-decoration.png"
                  alt=""
                  fill
                  className={styles.menuDecorationImg}
                />
              </div>

              <h2 className={styles.menuTitle}>{category.title}</h2>

              {category.items.map((item) => (
                <FoodItemCard
                  key={item.id}
                  title={item.name}
                  description={item.description}
                  price={item.price}
                  image={item.image}
                />
              ))}
            </LazySection>
          ))}
        </div>

        {/* divider decoration */}
        <div className={styles.categoryDecoration}>
          <Image
            src="/images/Menu/royal-decoration.png"
            alt=""
            fill
            className={styles.menuDecorationImg}
          />
        </div>

        {/* DRINKS */}
        <div className={styles.drinksSection}>
          {menuData.drinks.map((category, index) => (
            <div
              key={category.id}
              id={category.id}
              className={`${styles.drinkCategory} ${styles[`variant${index}`]}`}
            >
              <h2 className={styles.menuTitle}>{category.title}</h2>

              {category.items.map((item, i) => (
                <DrinkItemCard
                  key={`${item.name}-${i}`}
                  title={item.name}
                  detail={item.detail}
                  country={item.country}
                  price={item.price}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
