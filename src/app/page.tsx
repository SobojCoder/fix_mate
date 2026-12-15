// import Footer from "@/components/footer";
import Footer from "@/components/footer";
import Banner from "@/components/homePage/banner";
import Border from "@/components/homePage/border";
import Categories from "@/components/homePage/category";
import FeaturedServices from "@/components/homePage/feature";
import HowItWorks from "@/components/homePage/HowFixMateWorks";
import WhyChooseUs from "@/components/homePage/WhyChooseUs";


export default function Home() {
  return (
   <div>
      <Banner />
      <FeaturedServices />
      <Border />
      <HowItWorks />
      <Border />
      <Categories />
      <Border />
      <WhyChooseUs />
       <Footer />
   </div>
  );
}
