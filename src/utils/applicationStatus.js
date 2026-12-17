export const APPLICATION_STATUS_COPY = {
  submitted: "Application submitted — awaiting review.",
  under_review: "Application under review.",
  rejected: "Application not approved — you may submit a new application.",
  approved: "Application approved.",
};

export const getApplicationViewState = ({ loading, error, data }) => {
  if (loading) {
    return "loading";
  }

  if (error) {
    return "error";
  }

  if (!data) {
    return "loading";
  }

  if (data.verifiedAuthor === true) {
    return "redirect";
  }

  if (data.hasApplication !== true || !data.application) {
    return "form";
  }

  if (data.application.status === "rejected" && data.canReapply === true) {
    return "reapply";
  }

  return "status";
};
