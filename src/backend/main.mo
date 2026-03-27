import Map "mo:core/Map";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import List "mo:core/List";
import Order "mo:core/Order";
import Int "mo:core/Int";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  type Blob = Storage.ExternalBlob;

  module ZineIssue {
    public func compare(issue1 : ZineIssue, issue2 : ZineIssue) : Order.Order {
      Nat.compare(issue1.id, issue2.id);
    };
  };

  type ZineIssue = {
    id : Nat;
    title : Text;
    description : Text;
    coverBlobId : Text;
    fileBlobIds : [{ blobId : Text; fileName : Text; fileType : Text }];
    artistLinks : [{ name : Text; url : Text }];
    socialPostLinks : [{ label_ : Text; url : Text }];
    createdAt : Int;
  };

  type SiteAbout = {
    about : Text;
  };

  type SocialLink = {
    platform : Text;
    url : Text;
  };

  public type UserProfile = {
    name : Text;
  };

  let zineIssues = Map.empty<Nat, ZineIssue>();
  var nextIssueId = 0;

  let siteAboutList = List.empty<Text>();
  let siteSocialLinks = List.empty<SocialLink>();

  let userProfiles = Map.empty<Principal, UserProfile>();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Zine Issue CRUD Operations
  public shared ({ caller }) func createIssue(input : ZineIssue) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can create issues");
    };

    let id = nextIssueId;
    nextIssueId += 1;

    let issue = {
      input with
      id;
    };
    zineIssues.add(id, issue);
    id;
  };

  public shared ({ caller }) func updateIssue(id : Nat, issue : ZineIssue) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can update issues");
    };

    if (not zineIssues.containsKey(id)) { Runtime.trap("Issue not found") };

    zineIssues.add(id, issue);
  };

  public shared ({ caller }) func deleteIssue(id : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can delete issues");
    };

    if (not zineIssues.containsKey(id)) { Runtime.trap("Issue not found") };

    zineIssues.remove(id);
  };

  public query ({ caller }) func getIssue(id : Nat) : async ?ZineIssue {
    zineIssues.get(id);
  };

  public query ({ caller }) func listIssues() : async [ZineIssue] {
    zineIssues.values().toArray().sort();
  };

  // Site Settings Operations
  public shared ({ caller }) func updateSiteAbout(about : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can update site about");
    };

    siteAboutList.clear();
    siteAboutList.add(about);
  };

  public query ({ caller }) func getSiteAbout() : async Text {
    switch (siteAboutList.last()) {
      case (?about) { about };
      case (null) { "" };
    };
  };

  public shared ({ caller }) func updateSiteSocialLinks(links : [SocialLink]) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can update social links");
    };

    siteSocialLinks.clear();
    links.forEach(func(link) { siteSocialLinks.add(link) });
  };

  public query ({ caller }) func getSiteSocialLinks() : async [SocialLink] {
    siteSocialLinks.toArray();
  };
};
