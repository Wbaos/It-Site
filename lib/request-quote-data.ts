import { sanity } from "@/lib/sanity";

export type ApiService = {
  title: string;
  titleEs?: string;
  slug: string;
  description?: string;
  navDescription?: string;
  navDescriptionEs?: string;
  icon?: { alt?: string; asset?: { url?: string } };
  image?: { alt?: string; asset?: { url?: string } };
  price?: number;
  showPrice?: boolean;
  pricingModel?: "flat" | "hourly";
  hourlyConfig?: {
    minimumHours?: number;
    maximumHours?: number;
    billingIncrement?: number;
  };
  popular?: boolean;
  serviceType?: string;
};

export type ApiGroup = {
  title: string;
  slug: string;
  description?: string;
  promo?: {
    enabled?: boolean;
    title?: string;
    subtitle?: string;
    buttonText?: string;
    items?: string[];
    icon?: { alt?: string; asset?: { url?: string } };
  };
  services: ApiService[];
};

export type ApiCategory = {
  category: string;
  categoryEs?: string;
  categorySlug: string;
  icon?: any;
  displayOrder?: number;
  groups: ApiGroup[];
};

export type RequestQuoteContent = {
  heroTitle?: string;
  heroTitleEs?: string;
  heroSubtitle?: string;
  heroSubtitleEs?: string;
  steps?: Array<{
    title?: string;
    titleEs?: string;
    desc?: string;
    descEs?: string;
  }>;
  sidebarBenefitsTitle?: string;
  sidebarBenefits?: Array<{
    title?: string;
    desc?: string;
    icon?: { alt?: string; asset?: { url?: string } };
  }>;
  socialProof?: {
    icon?: { alt?: string; asset?: { url?: string } };
    quotesThisMonthText?: string;
    ratingValue?: number;
    reviewsText?: string;
  };
  immediateHelp?: {
    title?: string;
    subtitle?: string;
    phoneNumber?: string;
    phoneIcon?: { alt?: string; asset?: { url?: string } };
    phoneLabel?: string;
    phoneSubLabel?: string;
    chatLabel?: string;
    chatSubLabel?: string;
    chatUrl?: string;
    chatIcon?: { alt?: string; asset?: { url?: string } };
  };
};

export async function getServiceCategories(): Promise<ApiCategory[]> {
  // Fetch all service groups with promo and category
  const groupsQuery = `*[_type == "serviceGroup"]{
    _id,
    title,
    "slug": slug.current,
    description,
    order,
    promo {
      enabled,
      title,
      subtitle,
      buttonText,
      items,
      icon {
        asset->{url},
        alt
      }
    },
    category->{
      title,
      titleEs,
      "slug": slug.current,
      displayOrder,
      icon {
        "url": asset->url,
        alt
      }
    }
  }`;

  // Fetch all services
  const servicesQuery = `*[_type == "service" && enabled == true]{
    _id,
    title,
    titleEs,
    "slug": slug.current,
    serviceType,
    description,
    navDescription,
    navDescriptionEs,
    icon {
      asset->{url},
      alt
    },
    image {
      asset->{url},
      alt
    },
    price,
    showPrice,
    pricingModel,
    hourlyConfig{minimumHours, maximumHours, billingIncrement},
    popular,
    group->{_id}
  }`;

  const [groups, services] = await Promise.all([
    sanity.fetch(groupsQuery),
    sanity.fetch(servicesQuery),
  ]);

  // Group services by group _id
  const servicesByGroup: Record<string, ApiService[]> = {};
  for (const srv of services as any[]) {
    const groupId = srv.group?._id;
    if (!groupId) continue;
    if (!servicesByGroup[groupId]) servicesByGroup[groupId] = [];
    servicesByGroup[groupId].push({
      title: srv.title,
      titleEs: srv.titleEs,
      slug: srv.slug,
      description: srv.description,
      navDescription: srv.navDescription,
      navDescriptionEs: srv.navDescriptionEs,
      icon: srv.icon,
      image: srv.image,
      price: srv.price,
      showPrice: srv.showPrice,
      pricingModel: srv.pricingModel,
      hourlyConfig: srv.hourlyConfig,
      popular: srv.popular,
      serviceType: srv.serviceType,
    });
  }

  // Group by category
  const grouped: ApiCategory[] = [];
  for (const group of groups as any[]) {
    const catTitle = group.category?.title;
    const catSlug = group.category?.slug;
    if (!catSlug) continue;

    let categoryBucket = grouped.find((g) => g.categorySlug === catSlug);
    if (!categoryBucket) {
      categoryBucket = {
        category: catTitle,
        categoryEs: group.category?.titleEs,
        categorySlug: catSlug,
        icon: group.category?.icon ?? "tag",
        displayOrder: group.category?.displayOrder ?? 999,
        groups: [],
      };
      grouped.push(categoryBucket);
    }

    categoryBucket.groups.push({
      title: group.title,
      slug: group.slug,
      description: group.description,
      promo: group.promo,
      services: servicesByGroup[group._id] || [],
    });
  }
  grouped.sort(
    (a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999)
  );
  return grouped;
}

export async function getRequestQuoteContent(): Promise<RequestQuoteContent | null> {
  const query = `*[_type == "requestQuotePage"][0]{
    heroTitle,
    heroTitleEs,
    heroSubtitle,
    heroSubtitleEs,
    steps[]{
      title,
      titleEs,
      desc,
      descEs
    },
    sidebarBenefitsTitle,
    sidebarBenefits[]{
      title,
      desc,
      icon{
        alt,
        asset->{url}
      }
    },
    socialProof{
      icon{
        alt,
        asset->{url}
      },
      quotesThisMonthText,
      ratingValue,
      reviewsText
    },
    immediateHelp{
      title,
      subtitle,
      phoneNumber,
      phoneIcon{
        alt,
        asset->{url}
      },
      phoneLabel,
      phoneSubLabel,
      chatLabel,
      chatSubLabel,
      chatUrl,
      chatIcon{
        alt,
        asset->{url}
      }
    }
  }`;

  const data = await sanity.fetch(query);
  return (data ?? null) as RequestQuoteContent | null;
}
